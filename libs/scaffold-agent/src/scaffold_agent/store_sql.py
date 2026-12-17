"""SQL-backed RunStore: runs, step claims and the append-only event log (scaffold-ogp.4.6.2).

Tables: ``runs`` (indexed on status), ``run_events`` (unique on (run_id, seq), so two writers
cannot both append the same sequence number), and ``step_claims`` (primary key on
(run_id, step), so a claim is an insert and the losing insert is the conflict). Every mutation
runs in one transaction; the event sequence number is assigned inside it.
"""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncIterator, Sequence
from contextlib import asynccontextmanager
from typing import Any

from scaffold_db.base import Base
from sqlalchemy import Boolean, Index, Integer, String, Text, UniqueConstraint, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import Mapped, mapped_column

from scaffold_agent.events import RunEvent, dump_event, parse_event


def _load_json(text: str, what: str, run_id: str) -> Any:
    """Parse stored JSON. Corrupt stored data is an internal fault: fail loudly, naming the run."""
    try:
        return json.loads(text)
    except (TypeError, ValueError) as exc:
        raise RuntimeError(f"corrupt stored {what} for run {run_id}") from exc


class RunRow(Base):
    __tablename__ = "runs"

    run_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    workflow: Mapped[str] = mapped_column(String(128))
    status: Mapped[str] = mapped_column(String(32), default="running", index=True)
    input_json: Mapped[str | None] = mapped_column(Text, nullable=True)


class EventRow(Base):
    __tablename__ = "run_events"
    __table_args__ = (
        UniqueConstraint("run_id", "seq", name="uq_run_events_run_seq"),
        Index("ix_run_events_run_seq", "run_id", "seq"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    run_id: Mapped[str] = mapped_column(String(128))
    seq: Mapped[int] = mapped_column(Integer)
    type: Mapped[str] = mapped_column(String(64))
    body: Mapped[str] = mapped_column(Text)


class ClaimRow(Base):
    __tablename__ = "step_claims"

    run_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    step: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner: Mapped[str] = mapped_column(String(128))
    done: Mapped[bool] = mapped_column(Boolean, default=False)


async def create_schema(engine: AsyncEngine) -> None:
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)


class SqlRunStore:
    def __init__(self, engine: AsyncEngine) -> None:
        self._engine = engine
        self._sessions = async_sessionmaker(engine, expire_on_commit=False)
        self._schema_lock = asyncio.Lock()
        self._schema_done = asyncio.Event()

    async def _ensure_schema(self) -> None:
        """Create the store's tables on first use.

        Rendered services ship no migration files (the db feature renders code
        only), so the runs store owns its DDL: every table it queries is
        created with checkfirst before the first session (scaffold-xbs).
        Tables come from Base.metadata so type checkers see real Table
        objects; the Event guard lets concurrent first callers share one DDL.
        """
        if self._schema_done.is_set():
            return
        async with self._schema_lock:
            if not self._schema_done.is_set():
                async with self._engine.begin() as conn:
                    for name in ("runs", "run_events", "step_claims"):
                        table = Base.metadata.tables[name]
                        await conn.run_sync(table.create, checkfirst=True)
                self._schema_done.set()

    @asynccontextmanager
    async def _session(self) -> AsyncIterator[AsyncSession]:
        """One session with the schema guaranteed present."""
        await self._ensure_schema()
        async with self._sessions() as session:
            yield session

    async def create_run(
        self, run_id: str, workflow: str, input: dict[str, Any] | None = None
    ) -> None:
        async with self._session() as session:
            try:
                async with session.begin():
                    if await session.get(RunRow, run_id) is not None:
                        raise ValueError(f"run '{run_id}' already exists")
                    input_json = None if input is None else json.dumps(input, sort_keys=True)
                    session.add(
                        RunRow(
                            run_id=run_id,
                            workflow=workflow,
                            status="running",
                            input_json=input_json,
                        )
                    )
                    await _append(session, run_id, "run.created", {"workflow": workflow})
            except IntegrityError as exc:
                raise ValueError(f"run '{run_id}' already exists") from exc

    async def run_input(self, run_id: str) -> dict[str, Any] | None:
        async with self._session() as session:
            row = await session.get(RunRow, run_id)
            if row is None or row.input_json is None:
                return None
            return dict(_load_json(row.input_json, "input", run_id))

    async def append_event(self, run_id: str, type_name: str, payload: dict[str, Any]) -> RunEvent:
        async with self._sessions() as session, session.begin():
            await _require_run(session, run_id)
            return await _append(session, run_id, type_name, payload)

    async def events(self, run_id: str) -> tuple[RunEvent, ...]:
        async with self._session() as session:
            await _require_run(session, run_id)
            rows = await session.scalars(
                select(EventRow).where(EventRow.run_id == run_id).order_by(EventRow.seq)
            )
            return tuple(parse_event(_load_json(row.body, "event body", run_id)) for row in rows)

    async def list_runs(self) -> list[tuple[str, str]]:
        async with self._session() as session:
            rows = await session.execute(
                select(RunRow.run_id, RunRow.workflow).order_by(RunRow.run_id)
            )
            return [(run_id, workflow) for run_id, workflow in rows.all()]

    async def list_run_page(self, limit: int, after: str | None) -> list[tuple[str, str]]:
        """One keyset page of ``(run_id, workflow)`` ordered by run_id — a single SELECT.

        ``after`` is the exclusive lower bound carried by the pagination cursor. The PK is
        the keyset column: the runs table has no timestamp, and list_runs() already orders
        by run_id, so pages continue the existing order exactly.
        """
        async with self._session() as session:
            query = select(RunRow.run_id, RunRow.workflow).order_by(RunRow.run_id)
            if after is not None:
                query = query.where(RunRow.run_id > after)
            rows = await session.execute(query.limit(limit))
            return [(run_id, workflow) for run_id, workflow in rows.all()]

    async def events_for(self, run_ids: Sequence[str]) -> dict[str, tuple[RunEvent, ...]]:
        """Events for many runs in ONE batched SELECT, grouped per run in seq order.

        This is what keeps a paged list at most two statements per page: the page of runs
        plus one IN-query over their event logs (the N+1 fix for E1's 3488.4 ms p95). An
        empty request short-circuits to {} without touching the database.
        """
        if not run_ids:
            return {}
        async with self._session() as session:
            rows = await session.scalars(
                select(EventRow)
                .where(EventRow.run_id.in_(run_ids))
                .order_by(EventRow.run_id, EventRow.seq)
            )
            grouped: dict[str, list[RunEvent]] = {}
            for row in rows:
                grouped.setdefault(row.run_id, []).append(
                    parse_event(_load_json(row.body, "event body", row.run_id))
                )
            return {run_id: tuple(events) for run_id, events in grouped.items()}

    async def claim_step(self, run_id: str, step: str, owner: str) -> bool:
        async with self._session() as session:
            try:
                async with session.begin():
                    await _require_run(session, run_id)
                    session.add(ClaimRow(run_id=run_id, step=step, owner=owner, done=False))
                    await session.flush()
                    await _append(session, run_id, "step.started", {"step": step})
            except IntegrityError:
                return False
            return True

    async def release_step(self, run_id: str, step: str, owner: str) -> None:
        async with self._sessions() as session, session.begin():
            claim = await _claim_for(session, run_id, step, owner)
            await session.delete(claim)

    async def complete_step(
        self,
        run_id: str,
        step: str,
        owner: str,
        prompt_ref: str | None = None,
        output: str | None = None,
    ) -> RunEvent:
        async with self._sessions() as session, session.begin():
            claim = await _claim_for(session, run_id, step, owner)
            claim.done = True
            return await _append(
                session,
                run_id,
                "step.succeeded",
                {"step": step, "prompt_ref": prompt_ref, "output": output},
            )


async def _require_run(session: Any, run_id: str) -> RunRow:
    run: RunRow | None = await session.get(RunRow, run_id)
    if run is None:
        raise KeyError(f"unknown run '{run_id}'")
    return run


async def _claim_for(session: Any, run_id: str, step: str, owner: str) -> ClaimRow:
    await _require_run(session, run_id)
    claim: ClaimRow | None = await session.get(ClaimRow, (run_id, step))
    holder = None if claim is None else claim.owner
    if claim is None or holder != owner:
        raise PermissionError(f"step '{step}' is held by {holder!r}, not {owner!r}")
    return claim


async def _append(session: Any, run_id: str, type_name: str, payload: dict[str, Any]) -> RunEvent:
    last = await session.scalar(select(func.max(EventRow.seq)).where(EventRow.run_id == run_id))
    event = parse_event(
        {
            "schema_version": 1,
            "run_id": run_id,
            "seq": (last or 0) + 1,
            "type": type_name,
            "payload": payload,
        }
    )
    session.add(EventRow(run_id=run_id, seq=event.seq, type=event.type, body=dump_event(event)))
    if type_name == "run.failed":
        run = await session.get(RunRow, run_id)
        if run is not None:
            run.status = "failed"
    return event
