"""Exception hierarchy shared by every scaffold component."""

from __future__ import annotations

from typing import ClassVar


class ScaffoldError(Exception):
    """Base class for every error raised by the scaffold platform."""

    # HTTP status a service maps this error to in its problem response (see API conventions).
    http_status: ClassVar[int] = 500

    def __init__(self, message: str, *, component: str = "scaffold") -> None:
        self.component = component
        super().__init__(f"[{component}] {message}")


class ConfigError(ScaffoldError):
    """Configuration or secrets could not be loaded."""

    def __init__(self, message: str) -> None:
        super().__init__(message, component="config")


class PoolConfigError(ScaffoldError):
    """A connection pool was configured with an invalid limit."""

    def __init__(self, message: str) -> None:
        super().__init__(message, component="pooling")


class ServiceUnavailableError(ScaffoldError):
    """A backing service (db, cache, queue, secrets, logging) is unreachable."""

    http_status: ClassVar[int] = 503

    def __init__(self, message: str, *, component: str = "service") -> None:
        super().__init__(message, component=component)
