"""Idempotency-Key handling for unsafe requests (scaffold-7xi.2.7).

A request that carries an Idempotency-Key is run once. The key is reserved with
``set_json_if_absent``; the response is stored with ``set_json`` so a retry with the same key and
body replays it. The same key with a different body is a conflict, and a retry that arrives while
the first request is still running is "in progress". Both are reported as problem details by the
caller. Records live in the cache for ``ttl`` seconds, which bounds how long a key can be replayed.
"""

from __future__ import annotations

import hashlib
from collections.abc import Awaitable, Callable
from typing import Annotated, Any, Protocol, cast

from fastapi import Header, HTTPException
from scaffold_core import ServiceUnavailableError

_PREFIX = "idem:"
_PENDING = "pending"
_DONE = "done"


class IdempotencyConflictError(Exception):
    """The key was reused with a different request body (HTTP 422)."""


class IdempotencyInProgressError(Exception):
    """The first request with this key has not finished yet (HTTP 409)."""


class JsonCache(Protocol):
    async def get_json(self, key: str) -> Any: ...

    async def set_json(self, key: str, value: Any, *, ttl: float | None = None) -> None: ...

    async def set_json_if_absent(self, key: str, value: Any, *, ttl: float) -> bool: ...

    async def delete(self, *keys: str) -> int: ...


def body_fingerprint(body: bytes) -> str:
    """Stable fingerprint of a request body, so the stored key cannot hold the body itself."""
    return hashlib.sha256(body).hexdigest()


def require_idempotency_key(
    idempotency_key: Annotated[str | None, Header(alias="Idempotency-Key")] = None,
) -> str:
    """FastAPI dependency: the Idempotency-Key header, required (400 when absent)."""
    if not idempotency_key:
        raise HTTPException(status_code=400, detail="Idempotency-Key header is required")
    return idempotency_key


def _cacheable(response: object) -> object:
    """A JSON-safe form of ``response`` for the cache record.

    Pydantic models are not json.dumps-able; model_dump(mode="json") yields the
    same shape the response_model would serialise, so replay and first-pass
    responses stay identical (scaffold-6w3).
    """
    dump = getattr(response, "model_dump", None)
    if dump is not None:
        return dump(mode="json")
    return response


async def run_idempotent[T](
    cache: JsonCache,
    key: str,
    fingerprint: str,
    produce: Callable[[], Awaitable[T]],
    *,
    ttl: float,
) -> tuple[T, bool]:
    """Run ``produce`` at most once per key; return ``(response, replayed)``.

    ``replayed`` is True when the response came from an earlier request with the same key.
    """
    record_key = f"{_PREFIX}{key}"
    try:
        reserved = await cache.set_json_if_absent(
            record_key, {"fingerprint": fingerprint, "state": _PENDING}, ttl=ttl
        )
    except Exception as exc:
        raise ServiceUnavailableError(
            f"cache dependency unavailable: {exc}", component="redis"
        ) from exc
    if not reserved:
        try:
            existing = await cache.get_json(record_key)
        except Exception as exc:
            raise ServiceUnavailableError(
                f"cache dependency unavailable: {exc}", component="redis"
            ) from exc
        if existing is None:
            # The record expired between the reservation and this read: treat as a fresh request.
            return await run_idempotent(cache, key, fingerprint, produce, ttl=ttl)
        if existing.get("fingerprint") != fingerprint:
            raise IdempotencyConflictError(key)
        if existing.get("state") == _PENDING:
            raise IdempotencyInProgressError(key)
        return cast(T, existing["response"]), True

    try:
        response = await produce()
    except BaseException:
        # Release the key so a retry can run the request again.
        await cache.delete(record_key)
        raise
    try:
        await cache.set_json(
            record_key,
            {"fingerprint": fingerprint, "state": _DONE, "response": _cacheable(response)},
            ttl=ttl,
        )
    except Exception as exc:
        raise ServiceUnavailableError(
            f"cache dependency unavailable: {exc}", component="redis"
        ) from exc
    return response, False
