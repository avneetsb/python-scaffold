"""InMemoryRunStore caps retained runs and evicts the oldest coherently (scaffold-7xi.6.8).

Growth enters through create_run only; past MAX_RETAINED_RUNS the oldest run leaves all
four structures together, so its reads raise the existing unknown-run KeyError instead of
silently resurrecting empty state.
"""

import pytest
from scaffold_agent.store import MAX_RETAINED_RUNS, InMemoryRunStore


async def test_oldest_runs_are_evicted_when_the_cap_is_exceeded() -> None:
    store = InMemoryRunStore()
    ids = [f"run-{i}" for i in range(MAX_RETAINED_RUNS + 5)]
    for run_id in ids:
        await store.create_run(run_id, workflow="w")

    # the five oldest runs are gone; their reads raise the unknown-run error
    for run_id in ids[:5]:
        with pytest.raises(KeyError):
            await store.events(run_id)
    # retained runs stay readable with their created event intact
    assert [e.seq for e in await store.events(ids[5])] == [1]
    assert [e.seq for e in await store.events(ids[-1])] == [1]


def test_zero_max_retained_runs_is_rejected() -> None:
    with pytest.raises(ValueError, match="max_retained_runs"):
        InMemoryRunStore(max_retained_runs=0)
