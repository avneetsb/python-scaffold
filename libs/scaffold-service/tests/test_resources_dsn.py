"""build_resources creates pooled engine and sessions when a DSN is configured (scaffold-7xi.7.10).

The dsn branch of resources.py was unreachable from the existing tests, which build
with neither postgres_dsn nor redis_url. The engine stays lazy: nothing connects.
"""

from scaffold_service.resources import build_resources


def test_build_resources_with_postgres_dsn_creates_engine_and_sessions() -> None:
    resources = build_resources(postgres_dsn="postgresql+asyncpg://u:p@127.0.0.1:5432/db")
    assert resources.engine is not None
    assert resources.sessions is not None
    assert resources.cache is None  # only what is configured is created
