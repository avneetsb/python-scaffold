"""Pooled async SQLAlchemy engine factory (architecture rule 4: configured pools)."""

from __future__ import annotations

from scaffold_core.pooling import PoolConfig
from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine


def create_pooled_engine(url: str, config: PoolConfig, *, echo: bool = False) -> AsyncEngine:
    """Create an async engine with explicit, enforced pool limits.

    The engine is lazy — no connection is made until first use. Pool limits
    come from the caller's :class:`PoolConfig`, never from driver defaults.
    """
    return create_async_engine(
        url,
        pool_size=config.max_size,
        max_overflow=config.max_overflow,
        pool_timeout=config.timeout,
        echo=echo,
    )
