"""Connection-pooling enforcement shared by every pooled client library.

Architecture rule 4: pool sizes are configured, never implicit. Every pooled
factory in the scaffold takes an explicit :class:`PoolConfig` (or equivalent
limits) and refuses to construct a pool with non-positive limits.
"""

from __future__ import annotations

import os
from dataclasses import dataclass

from scaffold_core.errors import PoolConfigError


@dataclass(frozen=True, slots=True)
class PoolConfig:
    """Explicit connection-pool limits for one backing service."""

    name: str
    max_size: int
    max_overflow: int = 0
    timeout: float = 30.0

    def __post_init__(self) -> None:
        if self.max_size <= 0:
            raise PoolConfigError(f"pool '{self.name}': max_size must be > 0, got {self.max_size}")
        if self.max_overflow < 0:
            raise PoolConfigError(
                f"pool '{self.name}': max_overflow must be >= 0, got {self.max_overflow}"
            )
        if self.timeout <= 0:
            raise PoolConfigError(f"pool '{self.name}': timeout must be > 0, got {self.timeout}")


def resolve_pool_config(name: str, *, default_size: int, env_var: str | None = None) -> PoolConfig:
    """Build a PoolConfig, preferring the ``SCAFFOLD_<NAME>_POOL_SIZE`` env override."""
    var = env_var or f"SCAFFOLD_{name.upper().replace('-', '_')}_POOL_SIZE"
    raw = os.environ.get(var)
    size = default_size
    if raw is not None:
        try:
            size = int(raw)
        except ValueError as exc:
            raise PoolConfigError(f"pool '{name}': {var}={raw!r} is not an integer") from exc
    return PoolConfig(name=name, max_size=size)
