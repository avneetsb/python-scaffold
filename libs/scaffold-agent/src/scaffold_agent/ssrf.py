"""SSRF guard for the http_fetch tool (scaffold-ogp.4.2.2).

Agents must not reach private ranges or instance-metadata endpoints. A host is checked by
resolving it and refusing if ANY resolved address is forbidden. The fetch then connects to the
validated address itself, with the original host kept for the Host header and TLS SNI, so a
second DNS answer cannot redirect the connection after the check (DNS rebinding).
Redirects are not followed, because each hop would need its own check.
"""

from __future__ import annotations

import asyncio
import ipaddress
from collections.abc import Awaitable, Callable, Collection
from dataclasses import dataclass
from typing import Any

import httpx
from pydantic import BaseModel

from scaffold_agent.errors import PermanentStepError
from scaffold_agent.tools import ToolSpec

Resolver = Callable[[str], Awaitable[list[str]]]

# Ranges the stdlib predicates do not cover but that still reach internal infrastructure.
_EXTRA_FORBIDDEN = (
    ipaddress.ip_network("100.64.0.0/10"),  # shared CGNAT space, incl. Alibaba metadata
    ipaddress.ip_network("169.254.0.0/16"),  # link-local, incl. AWS/GCP/Azure metadata
    ipaddress.ip_network("fd00:ec2::/32"),  # AWS IPv6 instance metadata
)
_ALLOWED_SCHEMES = frozenset({"http", "https"})


class SSRFBlockedError(PermanentStepError, PermissionError):
    """Raised when a URL targets a forbidden host, scheme, or address."""


def is_forbidden_address(address: str) -> bool:
    ip = ipaddress.ip_address(address)
    if ip.version == 6 and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped
    if (
        ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    ):
        return True
    return any(ip in network for network in _EXTRA_FORBIDDEN)


async def system_resolver(host: str) -> list[str]:
    loop = asyncio.get_running_loop()
    infos = await loop.getaddrinfo(host, None)
    return sorted({str(info[4][0]) for info in infos})


async def check_url(
    url: str,
    *,
    resolver: Resolver = system_resolver,
    allowed_domains: Collection[str] | None = None,
) -> CheckedURL:
    parsed = httpx.URL(url)
    if parsed.scheme not in _ALLOWED_SCHEMES:
        raise SSRFBlockedError(f"scheme '{parsed.scheme}' is not allowed")
    host = parsed.host
    if not host:
        raise SSRFBlockedError("URL has no host")
    if allowed_domains is not None and not any(
        host == domain or host.endswith("." + domain) for domain in allowed_domains
    ):
        raise SSRFBlockedError(f"host '{host}' is not in the domain allowlist")
    addresses = await resolver(host)
    if not addresses:
        raise SSRFBlockedError(f"host '{host}' did not resolve")
    for address in addresses:
        if is_forbidden_address(address):
            raise SSRFBlockedError(f"host '{host}' resolves to forbidden address {address}")
    return CheckedURL(url=parsed, address=addresses[0])


@dataclass(frozen=True)
class CheckedURL:
    url: httpx.URL
    address: str


class HttpFetcher:
    """Fetches a URL only after the SSRF check, connecting to the validated address."""

    def __init__(
        self,
        *,
        transport: httpx.AsyncBaseTransport | None = None,
        resolver: Resolver = system_resolver,
        allowed_domains: Collection[str] | None = None,
        timeout: float = 10.0,
    ) -> None:
        self._resolver = resolver
        self._allowed_domains = allowed_domains
        kwargs: dict[str, Any] = {}
        if transport is not None:
            kwargs["transport"] = transport
        self._client = httpx.AsyncClient(timeout=timeout, follow_redirects=False, **kwargs)

    async def fetch(self, url: str) -> str:
        checked = await check_url(
            url, resolver=self._resolver, allowed_domains=self._allowed_domains
        )
        original_host = checked.url.host
        pinned = checked.url.copy_with(host=checked.address)
        response = await self._client.get(
            pinned,
            headers={"Host": checked.url.netloc.decode()},
            extensions={"sni_hostname": original_host},
        )
        response.raise_for_status()
        return response.text

    async def aclose(self) -> None:
        await self._client.aclose()


class FetchArgs(BaseModel):
    url: str


def make_http_fetch_tool(fetcher: HttpFetcher) -> ToolSpec:
    return ToolSpec(
        name="http_fetch",
        description="Fetch a public http(s) URL. Private and metadata addresses are refused.",
        args_model=FetchArgs,
        handler=lambda args: fetcher.fetch(args.url),
        timeout_seconds=15.0,
        max_output_bytes=65536,
    )
