"""Pool gauges read the SQLAlchemy pool at collection time (scaffold-7xi.5.2).

Engines are lazy: create_pooled_engine needs no live database, so the gauges can be
bound and collected in-process. Samples come from the default Prometheus registry
through its public collect() API — the same surface /metrics renders.
"""

from prometheus_client import REGISTRY
from scaffold_core import PoolConfig
from scaffold_db import create_pooled_engine, register_pool_metrics

DB_URL = "postgresql+asyncpg://scaffold:change-me@localhost:5432/scaffold"


def _sample(name: str) -> float:
    for metric in REGISTRY.collect():
        if metric.name == name:
            assert len(metric.samples) == 1, f"{name} should carry no labels"
            return float(metric.samples[0].value)
    raise AssertionError(f"{name} was never registered on the default registry")


async def test_gauges_read_the_bound_pool_at_collection_time() -> None:
    engine = create_pooled_engine(
        DB_URL, PoolConfig(name="db", max_size=7, max_overflow=3, timeout=12.0)
    )
    try:
        register_pool_metrics(engine)
        assert _sample("db_pool_size") == 7.0
        assert _sample("db_pool_checked_out") == 0.0
    finally:
        await engine.dispose()


async def test_rebinding_follows_the_latest_engine() -> None:
    first = create_pooled_engine(
        DB_URL, PoolConfig(name="first", max_size=3, max_overflow=0, timeout=5.0)
    )
    second = create_pooled_engine(
        DB_URL, PoolConfig(name="second", max_size=11, max_overflow=0, timeout=5.0)
    )
    try:
        register_pool_metrics(first)
        register_pool_metrics(second)
        assert _sample("db_pool_size") == 11.0
    finally:
        await first.dispose()
        await second.dispose()
