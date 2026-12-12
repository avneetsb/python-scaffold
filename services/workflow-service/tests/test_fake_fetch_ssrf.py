"""Fake-mode fetcher enforces the SSRF guard so the live run path refuses private hosts."""

from __future__ import annotations

import pytest
from scaffold_agent.ssrf import SSRFBlockedError

from workflow_service.fake_mode import FakeFetcher


async def test_loopback_url_is_refused_by_the_fake_fetcher() -> None:
    with pytest.raises(SSRFBlockedError):
        await FakeFetcher().fetch("http://127.0.0.1/secret")


async def test_public_url_returns_the_deterministic_page() -> None:
    page = await FakeFetcher().fetch("https://example.com/article")
    assert "example.com/article" in page
