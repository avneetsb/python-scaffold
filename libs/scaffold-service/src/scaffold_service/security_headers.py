"""Pure ASGI middleware adding the platform security headers (scaffold-7xi.3.10).

BaseHTTPMiddleware costs about 165 us per request (docs/perf/middleware-bench.md), so the
headers ride on a pass-through ASGI wrapper that mutates each outgoing ``http.response.start``
message — streaming responses (SSE) carry them without buffering the body.
"""

from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

HSTS_VALUE = "max-age=31536000; includeSubDomains"
NOSNIFF_VALUE = "nosniff"


class SecurityHeadersMiddleware:
    """Add Strict-Transport-Security and X-Content-Type-Options unless a route sets them."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers.setdefault("Strict-Transport-Security", HSTS_VALUE)
                headers.setdefault("X-Content-Type-Options", NOSNIFF_VALUE)
            await send(message)

        await self.app(scope, receive, send_with_headers)
