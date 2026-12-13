"""ASGI middleware: one correlation id per request, echoed on the response (scaffold-ogp.5.1.1).

A well-formed incoming ``X-Correlation-ID`` is kept so a caller's trace continues through this
service. A missing or malformed one is replaced with a fresh id, so a hostile value cannot be
injected into logs. The id is bound for the request's duration and echoed on every response.
"""

from __future__ import annotations

from collections.abc import Awaitable, Callable, MutableMapping
from typing import Any

from scaffold_core.correlation import (
    bind_correlation_id,
    is_valid_correlation_id,
    new_correlation_id,
)

Scope = MutableMapping[str, Any]
Message = MutableMapping[str, Any]
Receive = Callable[[], Awaitable[Message]]
Send = Callable[[Message], Awaitable[None]]
_HEADER = b"x-correlation-id"
# Scope key holding the request's id, for handlers that run after the context has unwound
# (Starlette's catch-all error handler runs outside this middleware).
CORRELATION_SCOPE_KEY = "scaffold.correlation_id"


class CorrelationMiddleware:
    def __init__(self, app: Callable[[Scope, Receive, Send], Awaitable[None]]) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        cid = _incoming(scope) or new_correlation_id()
        scope[CORRELATION_SCOPE_KEY] = cid

        async def send_with_id(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", []))
                headers.append((_HEADER, cid.encode("ascii")))
                message = {**message, "headers": headers}
            await send(message)

        with bind_correlation_id(cid):
            await self.app(scope, receive, send_with_id)


def _incoming(scope: Scope) -> str | None:
    for name, value in scope.get("headers", []):
        if name == _HEADER:
            candidate = value.decode("latin-1")
            return candidate if is_valid_correlation_id(candidate) else None
    return None
