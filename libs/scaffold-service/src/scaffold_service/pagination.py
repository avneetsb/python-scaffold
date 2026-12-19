"""Keyset pagination for scaffold list endpoints (API conventions).

Every list endpoint pages the same way: ``limit`` is bounded to 1..200 with a default of 50, and
``next_cursor`` is an opaque base64url token carrying the keyset position of the last item. A cursor
that cannot be decoded is a client error (400), rendered as a problem by the app's error handlers.
"""

from __future__ import annotations

import base64
import binascii
import json
from typing import Annotated, Any

from fastapi import HTTPException, Query
from pydantic import BaseModel, Field

DEFAULT_LIMIT = 50
MAX_LIMIT = 200


class Page[T](BaseModel):
    """One page of results. ``next_cursor`` is None on the last page."""

    items: list[T]
    next_cursor: str | None = Field(default=None, description="Opaque token for the next page.")


def encode_cursor(position: dict[str, Any]) -> str:
    """Encode a keyset position as an opaque, URL-safe token (sorted keys, no padding)."""
    raw = json.dumps(position, sort_keys=True, separators=(",", ":"), default=str).encode()
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def decode_cursor(cursor: str) -> dict[str, Any]:
    """Return the keyset position a cursor encodes; a malformed token is a 400."""
    padded = cursor + "=" * (-len(cursor) % 4)
    try:
        position = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")))
    except (binascii.Error, UnicodeError, ValueError) as exc:
        raise HTTPException(status_code=400, detail="invalid cursor") from exc
    if not isinstance(position, dict):
        raise HTTPException(status_code=400, detail="invalid cursor")
    return position


def limit_param(
    limit: Annotated[int, Query(ge=1, le=MAX_LIMIT, description="Page size.")] = DEFAULT_LIMIT,
) -> int:
    """Dependency: the page size, bounded to 1..200 with a default of 50."""
    return limit
