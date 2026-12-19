"""Connection budget: replicas x pool size must fit Postgres max_connections (5.3.4).

Each replica of a service opens its own pool, so the database sees the sum of
``replicas * pool size`` across services. That total must stay under ``max_connections`` minus
a reserve kept for superuser and maintenance sessions. Compose sets no ``max_connections``, so
the Postgres default applies; it is stated here rather than assumed.
"""

from __future__ import annotations

from collections.abc import Mapping

POSTGRES_DEFAULT_MAX_CONNECTIONS = 100
DEFAULT_RESERVED_CONNECTIONS = 3


def total_connections(
    replicas: Mapping[str, int],
    pool_per_replica: Mapping[str, int],
) -> int:
    return sum(replicas[name] * pool_per_replica[name] for name in replicas)


def check_budget(
    replicas: Mapping[str, int],
    pool_per_replica: Mapping[str, int],
    *,
    max_connections: int = POSTGRES_DEFAULT_MAX_CONNECTIONS,
    reserved: int = DEFAULT_RESERVED_CONNECTIONS,
) -> list[str]:
    """Violation messages, empty when the planned pools fit the database."""
    missing = sorted(set(replicas) - set(pool_per_replica))
    if missing:
        return [f"no pool size declared for {', '.join(missing)}"]
    usable = max_connections - reserved
    total = total_connections(replicas, pool_per_replica)
    if total > usable:
        return [f"planned {total} connections exceed {usable} usable of {max_connections}"]
    return []


def max_replicas(
    pool_size: int,
    *,
    max_connections: int = POSTGRES_DEFAULT_MAX_CONNECTIONS,
    reserved: int = DEFAULT_RESERVED_CONNECTIONS,
) -> int:
    """How many replicas of one service fit alone, at this pool size."""
    if pool_size <= 0:
        raise ValueError("pool_size must be > 0")
    return (max_connections - reserved) // pool_size
