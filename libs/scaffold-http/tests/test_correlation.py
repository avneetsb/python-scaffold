"""Outbound calls carry the current correlation id (scaffold-ogp.5.1.1)."""

from __future__ import annotations

import httpx
from scaffold_core.correlation import bind_correlation_id
from scaffold_http.client import HttpClient


def _capturing_client(seen: dict[str, str]) -> HttpClient:
    def handler(request: httpx.Request) -> httpx.Response:
        seen["correlation"] = request.headers.get("x-correlation-id", "")
        return httpx.Response(200)

    return HttpClient(httpx.AsyncClient(transport=httpx.MockTransport(handler)))


async def test_correlation_outbound_request_carries_the_bound_id() -> None:
    seen: dict[str, str] = {}
    client = _capturing_client(seen)
    with bind_correlation_id("req-xyz"):
        await client.get("http://downstream.test/")
    await client.aclose()
    assert seen["correlation"] == "req-xyz"


async def test_correlation_outbound_request_has_no_header_when_unbound() -> None:
    seen: dict[str, str] = {}
    client = _capturing_client(seen)
    await client.get("http://downstream.test/")
    await client.aclose()
    assert seen["correlation"] == ""


async def test_correlation_explicit_caller_header_is_not_overridden() -> None:
    seen: dict[str, str] = {}
    client = _capturing_client(seen)
    with bind_correlation_id("req-xyz"):
        await client.get("http://downstream.test/", headers={"X-Correlation-ID": "caller-set"})
    await client.aclose()
    assert seen["correlation"] == "caller-set"
