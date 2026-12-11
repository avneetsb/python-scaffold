"""Property suites: edge cases explored automatically (scaffold-ogp.7.2.2).

Three suites: the run-event wire format round-trips for any valid run, the append-only event log
enforces contiguous sequence numbers for any sequence of appends, and pool configuration is
validated and honored by the engine for any valid size.
"""

from __future__ import annotations

import json
from typing import Any

import pytest
from hypothesis import given, settings
from hypothesis import strategies as st
from scaffold_agent.events import EventLog, dump_event, parse_event
from scaffold_core.errors import PoolConfigError
from scaffold_core.pooling import PoolConfig
from scaffold_db.engine import create_pooled_engine

ident = st.text(
    alphabet=st.characters(min_codepoint=33, max_codepoint=126), min_size=1, max_size=40
)


def _created(run_id: str, workflow: str, seq: int = 1) -> dict[str, object]:
    return {
        "schema_version": 1,
        "run_id": run_id,
        "seq": seq,
        "type": "run.created",
        "payload": {"workflow": workflow},
    }


@settings(max_examples=100)
@given(run_id=ident, workflow=ident)
def test_property_event_wire_format_round_trips(run_id: str, workflow: str) -> None:
    event = parse_event(_created(run_id, workflow))
    again = parse_event(json.loads(dump_event(event)))
    assert again == event


@settings(max_examples=100)
@given(seq=st.integers(min_value=1, max_value=12), offset=st.integers(min_value=-3, max_value=3))
def test_property_event_log_enforces_contiguous_sequence(seq: int, offset: int) -> None:
    log = EventLog()
    for n in range(1, seq):
        log.append(parse_event(_created("run-1", "wf", seq=n)))
    candidate = seq + offset
    if candidate < 1:
        return
    event = parse_event(_created("run-1", "wf", seq=candidate))
    if candidate == seq:
        log.append(event)
        assert len(log.events) == seq
    else:
        with pytest.raises(ValueError, match="seq must be"):
            log.append(event)
        assert len(log.events) == seq - 1


@settings(max_examples=100)
@given(
    max_size=st.integers(min_value=1, max_value=50),
    max_overflow=st.integers(min_value=0, max_value=50),
    timeout=st.floats(min_value=0.1, max_value=120.0, allow_nan=False),
)
def test_property_pool_config_accepts_valid_limits(
    max_size: int, max_overflow: int, timeout: float
) -> None:
    config = PoolConfig(name="db", max_size=max_size, max_overflow=max_overflow, timeout=timeout)
    assert (config.max_size, config.max_overflow, config.timeout) == (
        max_size,
        max_overflow,
        timeout,
    )


@settings(max_examples=50)
@given(max_size=st.integers(max_value=0))
def test_property_pool_config_rejects_non_positive_size(max_size: int) -> None:
    with pytest.raises(PoolConfigError):
        PoolConfig(name="db", max_size=max_size)


@settings(max_examples=25)
@given(
    max_size=st.integers(min_value=1, max_value=30),
    max_overflow=st.integers(min_value=0, max_value=30),
)
def test_property_pooled_engine_honors_configured_limits(max_size: int, max_overflow: int) -> None:
    engine = create_pooled_engine(
        "postgresql+asyncpg://u:p@localhost:5432/db",
        PoolConfig(name="db", max_size=max_size, max_overflow=max_overflow),
    )
    # QueuePool's size and overflow are not in SQLAlchemy's stubs; read them explicitly.
    pool: Any = engine.sync_engine.pool
    assert pool.size() == max_size
    assert pool._max_overflow == max_overflow
