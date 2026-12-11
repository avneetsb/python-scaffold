"""http_fetch tool with SSRF guard (scaffold-ogp.4.2.2).

Every address a host resolves to is checked, including the metadata endpoints. The
connection then goes to the validated address itself, so a DNS answer cannot change between
the check and the fetch. Tests use an injected resolver and a mock transport: no network.
"""

from __future__ import annotations

from typing import Any

import httpx
import pytest
from scaffold_agent.ssrf import (
    HttpFetcher,
    SSRFBlockedError,
    check_url,
    is_forbidden_address,
    make_http_fetch_tool,
)
from scaffold_agent.tools import ToolRegistry


def _resolver(mapping: dict[str, list[str]]) -> Any:
    async def resolve(host: str) -> list[str]:
        return mapping[host]

    return resolve


@pytest.mark.parametrize(
    "address",
    [
        "127.0.0.1",
        "10.0.0.5",
        "172.16.0.1",
        "192.168.1.1",
        "169.254.169.254",  # AWS / GCP / Azure instance metadata
        "100.100.100.200",  # Alibaba metadata (shared CGNAT space)
        "100.64.0.1",
        "0.0.0.0",  # noqa: S104 - a forbidden address under test, not a bind
        "224.0.0.1",
        "::1",
        "fd00:ec2::254",  # AWS IPv6 metadata
        "fe80::1",
        "::ffff:10.0.0.1",  # IPv4-mapped private
    ],
)
def test_ssrf_blocks_private_loopback_link_local_and_metadata(address: str) -> None:
    assert is_forbidden_address(address) is True


@pytest.mark.parametrize("address", ["93.184.216.34", "8.8.8.8", "2606:4700:4700::1111"])
def test_ssrf_allows_public_addresses(address: str) -> None:
    assert is_forbidden_address(address) is False


async def test_ssrf_blocks_a_host_resolving_to_a_private_address() -> None:
    resolve = _resolver({"evil.example": ["93.184.216.34", "169.254.169.254"]})
    with pytest.raises(SSRFBlockedError, match=r"169\.254\.169\.254"):
        await check_url("http://evil.example/data", resolver=resolve)


async def test_ssrf_rejects_non_http_schemes_and_missing_hosts() -> None:
    resolve = _resolver({})
    with pytest.raises(SSRFBlockedError, match="scheme"):
        await check_url("file:///etc/passwd", resolver=resolve)
    with pytest.raises(SSRFBlockedError, match="scheme"):
        await check_url("gopher://example.com/", resolver=resolve)
    with pytest.raises(SSRFBlockedError, match="host"):
        await check_url("http:///path", resolver=resolve)


async def test_ssrf_domain_allowlist_permits_subdomains_only() -> None:
    resolve = _resolver({"api.docs.example": ["93.184.216.34"], "other.test": ["93.184.216.34"]})
    checked = await check_url(
        "https://api.docs.example/v1",
        resolver=resolve,
        allowed_domains={"docs.example"},
    )
    assert checked.url.host == "api.docs.example"
    with pytest.raises(SSRFBlockedError, match="allowlist"):
        await check_url(
            "https://other.test/",
            resolver=resolve,
            allowed_domains={"docs.example"},
        )


async def test_ssrf_connects_to_the_validated_address_not_a_fresh_lookup() -> None:
    seen: dict[str, Any] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["host"] = request.url.host
        seen["host_header"] = request.headers["host"]
        seen["sni"] = request.extensions.get("sni_hostname")
        return httpx.Response(200, text="page body")

    fetcher = HttpFetcher(
        transport=httpx.MockTransport(handler),
        resolver=_resolver({"example.com": ["93.184.216.34"]}),
    )
    body = await fetcher.fetch("https://example.com/page")
    await fetcher.aclose()

    assert body == "page body"
    assert seen["host"] == "93.184.216.34", "the connection must pin the validated IP"
    assert seen["host_header"] == "example.com"
    assert seen["sni"] == "example.com"


async def test_ssrf_fetcher_refuses_a_private_target_before_any_request() -> None:
    calls = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        return httpx.Response(200, text="secret")

    fetcher = HttpFetcher(
        transport=httpx.MockTransport(handler),
        resolver=_resolver({"metadata.internal": ["169.254.169.254"]}),
    )
    with pytest.raises(SSRFBlockedError):
        await fetcher.fetch("http://metadata.internal/latest/meta-data")
    await fetcher.aclose()
    assert calls["n"] == 0


async def test_ssrf_http_fetch_tool_is_refused_for_loopback_through_the_registry() -> None:
    fetcher = HttpFetcher(
        transport=httpx.MockTransport(lambda request: httpx.Response(200, text="x")),
        resolver=_resolver({"localhost": ["127.0.0.1"]}),
    )
    registry = ToolRegistry()
    registry.register(make_http_fetch_tool(fetcher))
    with pytest.raises(SSRFBlockedError, match=r"127\.0\.0\.1"):
        await registry.run(
            "http_fetch", {"url": "http://localhost:8000/"}, allowlist={"http_fetch"}
        )
    await fetcher.aclose()
