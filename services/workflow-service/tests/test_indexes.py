"""Index review: the run store declares the indexes its hot queries need (scaffold-ogp.5.3.5).

- Replaying a run reads its events by (run_id, seq): ix_run_events_run_seq serves it, and the
  unique constraint on the same pair guards against duplicate sequence numbers.
- Listing runs by status uses the index on runs.status.
- Claim checks read step_claims by (run_id, step): the composite primary key serves them.
"""

from __future__ import annotations

from typing import cast

from sqlalchemy import Index, Table, UniqueConstraint

from workflow_service.store_sql import ClaimRow, EventRow, RunRow


def _table(model: object) -> Table:
    return cast(Table, getattr(model, "__table__"))


def _index_columns(table: Table) -> dict[str, tuple[str, ...]]:
    return {
        str(index.name): tuple(column.name for column in index.columns)
        for index in table.indexes
        if isinstance(index, Index)
    }


def test_indexes_run_events_replay_by_run_and_seq() -> None:
    table = _table(EventRow)
    assert _index_columns(table).get("ix_run_events_run_seq") == ("run_id", "seq")
    uniques = [c for c in table.constraints if isinstance(c, UniqueConstraint)]
    assert any(tuple(col.name for col in u.columns) == ("run_id", "seq") for u in uniques)


def test_indexes_runs_listed_by_status() -> None:
    assert _table(RunRow).c.status.index is True


def test_indexes_step_claims_keyed_by_run_and_step() -> None:
    primary = tuple(column.name for column in _table(ClaimRow).primary_key.columns)
    assert primary == ("run_id", "step")
