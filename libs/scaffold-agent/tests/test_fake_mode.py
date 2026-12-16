"""Fake-mode stand-ins: SSRF-enforced fetcher and canned summary (scaffold-7xi.9.6).

Harvested from the workflow sample: test_fake_fetch_ssrf.py and test_fake_llm_output.py
(scaffold-ogp.11.1.3 / scaffold-qp3). The service's registry-level test_fake_mode.py
stays with the worker because the demo registry was not harvested. The last test pins
the union boundary: scripted responses keep precedence and still raise when exhausted.
"""

from __future__ import annotations

import pytest
from scaffold_agent.ssrf import SSRFBlockedError
from scaffold_agent.testing import FakeFetcher, FakeLLM


async def test_loopback_url_is_refused_by_the_fake_fetcher() -> None:
    with pytest.raises(SSRFBlockedError):
        await FakeFetcher().fetch("http://127.0.0.1/secret")


async def test_public_url_returns_the_deterministic_page() -> None:
    page = await FakeFetcher().fetch("https://example.com/article")
    assert "example.com/article" in page


@pytest.mark.asyncio
async def test_fake_summary_reports_the_prompt_length() -> None:
    result = await FakeLLM().chat([{"role": "user", "content": "abcd"}])
    assert result.text == "Fake summary (4 prompt chars)."
    assert result.finish_reason == "stop"


@pytest.mark.asyncio
async def test_fake_summary_handles_no_messages() -> None:
    result = await FakeLLM().chat([])
    assert result.text == "Fake summary (0 prompt chars)."


@pytest.mark.asyncio
async def test_fake_summary_depends_on_its_input() -> None:
    short = await FakeLLM().chat([{"role": "user", "content": "a"}])
    long = await FakeLLM().chat([{"role": "user", "content": "a" * 50}])
    assert short.text != long.text


@pytest.mark.asyncio
async def test_scripted_responses_keep_precedence_and_raise_when_exhausted() -> None:
    llm = FakeLLM(["scripted"])
    result = await llm.chat([{"role": "user", "content": "x"}])
    assert result.text == "scripted"
    with pytest.raises(LookupError):
        await llm.chat([])
