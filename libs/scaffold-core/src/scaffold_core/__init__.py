"""Shared primitives for the scaffold platform.

No IO happens at import time (REPO_STRUCTURE rule 1).
"""

from scaffold_core.errors import (
    ConfigError,
    PoolConfigError,
    ScaffoldError,
    ServiceUnavailableError,
)
from scaffold_core.pooling import PoolConfig, resolve_pool_config
from scaffold_core.types import JSONValue

__all__ = [
    "ConfigError",
    "JSONValue",
    "PoolConfig",
    "PoolConfigError",
    "ScaffoldError",
    "ServiceUnavailableError",
    "resolve_pool_config",
]
