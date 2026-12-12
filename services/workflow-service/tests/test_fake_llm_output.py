"""The fake LLM's summary depends on the prompt it is given (length of the last message)."""

from __future__ import annotations

import pytest

from workflow_service.fake_mode import FakeLLM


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
