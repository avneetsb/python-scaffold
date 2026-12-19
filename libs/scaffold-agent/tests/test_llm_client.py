"""OpenAI-compatible chat-completions client on pooled scaffold-http (LLM client design).

All tests use httpx.MockTransport, so no live endpoint or API key is required.
"""

from __future__ import annotations

import json
from typing import Any

import httpx
import pytest
from scaffold_agent.llm_client import ChatResult, LLMClient, LLMSettings, LLMSettingsError


def _completion_body(text: str = "hello there") -> dict[str, Any]:
    return {
        "id": "chatcmpl-1",
        "object": "chat.completion",
        "model": "qwen-test",
        "choices": [
            {
                "index": 0,
                "message": {"role": "assistant", "content": text},
                "finish_reason": "stop",
            }
        ],
        "usage": {"prompt_tokens": 11, "completion_tokens": 3, "total_tokens": 14},
    }


def _settings() -> LLMSettings:
    return LLMSettings(base_url="http://llm.test/v1", api_key="sk-test", model="qwen-test")


def test_llm_client_settings_read_from_env() -> None:
    env = {
        "LLM_BASE_URL": "http://127.0.0.1:1234/v1",
        "LLM_API_KEY": "k",
        "LLM_MODEL": "Qwen3.8-Flash-Next-oQ4e-mtp",
    }
    settings = LLMSettings.from_env(env)
    assert settings.base_url == "http://127.0.0.1:1234/v1"
    assert settings.api_key == "k"
    assert settings.model == "Qwen3.8-Flash-Next-oQ4e-mtp"


def test_llm_client_settings_fail_loudly_when_missing() -> None:
    with pytest.raises(LLMSettingsError, match="LLM_BASE_URL"):
        LLMSettings.from_env({"LLM_API_KEY": "k", "LLM_MODEL": "m"})


async def test_llm_client_chat_returns_text_and_token_usage() -> None:
    seen: dict[str, Any] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["auth"] = request.headers["authorization"]
        seen["body"] = json.loads(request.content)
        return httpx.Response(200, json=_completion_body("hello there"))

    client = LLMClient(_settings(), transport=httpx.MockTransport(handler))
    result = await client.chat([{"role": "user", "content": "hi"}])
    await client.aclose()

    assert isinstance(result, ChatResult)
    assert result.text == "hello there"
    assert result.prompt_tokens == 11
    assert result.completion_tokens == 3
    assert seen["url"] == "http://llm.test/v1/chat/completions"
    assert seen["auth"] == "Bearer sk-test"
    assert seen["body"]["model"] == "qwen-test"
    assert seen["body"]["messages"] == [{"role": "user", "content": "hi"}]


async def test_llm_client_post_is_never_retried_on_503() -> None:
    calls = {"n": 0}

    def handler(request: httpx.Request) -> httpx.Response:
        calls["n"] += 1
        return httpx.Response(503, json={"error": "busy"})

    client = LLMClient(_settings(), transport=httpx.MockTransport(handler))
    with pytest.raises(httpx.HTTPStatusError):
        await client.chat([{"role": "user", "content": "hi"}])
    await client.aclose()

    assert calls["n"] == 1, "chat completions is a POST and must not be retried"


async def test_llm_client_raises_on_error_status() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(401, json={"error": "bad key"})

    client = LLMClient(_settings(), transport=httpx.MockTransport(handler))
    with pytest.raises(httpx.HTTPStatusError):
        await client.chat([{"role": "user", "content": "hi"}])
    await client.aclose()
