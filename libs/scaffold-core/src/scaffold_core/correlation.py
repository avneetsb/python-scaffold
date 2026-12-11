"""Correlation id shared by services and HTTP clients (scaffold-ogp.5.1.1).

The id lives in a contextvar so any code on the request's task can read it: handlers, log
records, and outbound HTTP calls. It lives in scaffold-core so both scaffold-service (which
binds it per request) and scaffold-http (which forwards it) can depend on it without a cycle.
"""

from __future__ import annotations

import re
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from contextvars import ContextVar

CORRELATION_HEADER = "X-Correlation-ID"
_VALID = re.compile(r"^[A-Za-z0-9._:-]{1,128}$")
_current: ContextVar[str | None] = ContextVar("correlation_id", default=None)


def current_correlation_id() -> str | None:
    return _current.get()


def new_correlation_id() -> str:
    return uuid.uuid4().hex


def is_valid_correlation_id(value: str) -> bool:
    return bool(_VALID.match(value))


@contextmanager
def bind_correlation_id(value: str) -> Iterator[str]:
    """Bind ``value`` for the duration of the block, then restore the previous binding."""
    token = _current.set(value)
    try:
        yield value
    finally:
        _current.reset(token)
