"""DB pool gauges read from the SQLAlchemy pool at scrape time (scaffold-7xi.5.2).

The metric names are the dashboard contract — the saturation panels and alerts read
them — so they stay unchanged. Both gauges sit on the default Prometheus registry,
which the shared factory exposes on /metrics, and their values are read from the
engine pool at collection time, never cached at registration: a gauge cannot drift
from the engine it is bound to. Re-registering rebinds; the last engine wins.
"""

from __future__ import annotations

from typing import Protocol, cast

from prometheus_client import Gauge
from sqlalchemy.ext.asyncio import AsyncEngine

DB_POOL_CHECKED_OUT = Gauge(
    "db_pool_checked_out",
    "Pool connections currently checked out by requests.",
)
DB_POOL_SIZE = Gauge(
    "db_pool_size",
    "Current size of the connection pool.",
)


class _PoolStats(Protocol):
    """The read surface the gauges need; the concrete pools provide it."""

    def checkedout(self) -> int: ...

    def size(self) -> int: ...


def register_pool_metrics(engine: AsyncEngine) -> None:
    """Bind both gauges to this engine's pool, reading checkedout()/size() per scrape."""
    pool = cast(_PoolStats, engine.pool)
    DB_POOL_CHECKED_OUT.set_function(lambda: pool.checkedout())
    DB_POOL_SIZE.set_function(lambda: pool.size())
