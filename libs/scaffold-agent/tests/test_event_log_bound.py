"""EventLog bounds its retention window and keeps seq validation past the cap (scaffold-7xi.6.6).

Driven through InMemoryRunStore's public surface: a runaway run exceeds the window, the
oldest events evict, and appends continue validating from the retained window head
(``next_seq``) instead of the retained length.
"""

import pytest
from scaffold_agent.events import DEFAULT_EVENT_LOG_MAX, EventLog
from scaffold_agent.store import InMemoryRunStore


async def test_cap_engages_and_appends_continue_past_the_eviction_boundary() -> None:
    store = InMemoryRunStore()
    await store.create_run("run-cap", workflow="w")
    total = DEFAULT_EVENT_LOG_MAX + 5
    for i in range(total):
        await store.append_event("run-cap", "token", {"step": f"s{i}", "text": str(i)})

    retained = [e.seq for e in await store.events("run-cap")]
    # created(seq 1) + total appends give seqs 1..total+1; the window keeps the last MAX
    assert retained == list(range(total - DEFAULT_EVENT_LOG_MAX + 2, total + 2))

    # the next append validates from the window head, not the retained length
    extra = await store.append_event("run-cap", "token", {"step": "after", "text": "x"})
    assert extra.seq == total + 2
    assert len(await store.events("run-cap")) == DEFAULT_EVENT_LOG_MAX


def test_zero_max_events_is_rejected() -> None:
    with pytest.raises(ValueError, match="max_events"):
        EventLog(max_events=0)
