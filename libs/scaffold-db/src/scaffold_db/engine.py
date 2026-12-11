"""Pooled async SQLAlchemy engine factory (architecture rule 4: configured pools)."""

from __future__ import annotations

from scaffold_core.pooling import PoolConfig
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine

# Seconds after which a pooled connection is discarded and reopened. Keeps the pool
# from holding connections a load balancer or server has silently dropped.
DEFAULT_POOL_RECYCLE_S = 1800
# Server-side ceiling for any single statement, in milliseconds. A runaway query
# is cancelled by Postgres instead of holding a pooled connection indefinitely.
DEFAULT_STATEMENT_TIMEOUT_MS = 30_000


def create_pooled_engine(
    url: str,
    config: PoolConfig,
    *,
    echo: bool = False,
    statement_timeout_ms: int = DEFAULT_STATEMENT_TIMEOUT_MS,
    pool_recycle_s: int = DEFAULT_POOL_RECYCLE_S,
    search_path: str | None = None,
) -> AsyncEngine:
    """Create an async engine with explicit, enforced pool limits and health checks.

    The engine is lazy — no connection is made until first use. Pool limits
    come from the caller's :class:`PoolConfig`, never from driver defaults.
    ``pool_pre_ping`` validates each checkout, so a dropped connection is
    replaced instead of failing the request that picked it up.
    """
    return create_async_engine(
        url,
        pool_size=config.max_size,
        max_overflow=config.max_overflow,
        pool_timeout=config.timeout,
        pool_pre_ping=True,
        pool_recycle=pool_recycle_s,
        connect_args={"server_settings": _server_settings(statement_timeout_ms, search_path)},
        echo=echo,
    )


def _server_settings(statement_timeout_ms: int, search_path: str | None) -> dict[str, str]:
    settings = {"statement_timeout": str(statement_timeout_ms)}
    if search_path is not None:
        settings["search_path"] = search_path
    return settings
