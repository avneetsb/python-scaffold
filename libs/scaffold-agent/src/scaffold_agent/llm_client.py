"""Thin OpenAI-compatible chat-completions client (ADR-0007).

One LLM access pattern for the runtime: an async client on pooled scaffold-http
speaking ``POST {base_url}/chat/completions``. The endpoint is configured by
``LLM_BASE_URL``, ``LLM_API_KEY`` and ``LLM_MODEL``, so a local oMLX server or a
cloud provider is an environment change, not a code change.

Chat completions is a POST and therefore is never retried by HttpClient, so a
retry can never repeat a completion the server already billed.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

import httpx
from scaffold_core.pooling import PoolConfig
from scaffold_http.client import HttpClient, create_pooled_client

_REQUIRED_ENV = ("LLM_BASE_URL", "LLM_API_KEY", "LLM_MODEL")
_DEFAULT_POOL = PoolConfig(name="llm", max_size=10)


class LLMSettingsError(ValueError):
    """Raised when a required LLM setting is missing from the environment."""


@dataclass(frozen=True)
class LLMSettings:
    base_url: str
    api_key: str
    model: str

    @classmethod
    def from_env(cls, env: Mapping[str, str]) -> LLMSettings:
        missing = [name for name in _REQUIRED_ENV if not env.get(name)]
        if missing:
            raise LLMSettingsError(f"missing LLM settings: {', '.join(missing)}")
        return cls(
            base_url=env["LLM_BASE_URL"],
            api_key=env["LLM_API_KEY"],
            model=env["LLM_MODEL"],
        )


@dataclass(frozen=True)
class ChatResult:
    text: str
    finish_reason: str | None
    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class LLMClient:
    """Async chat-completions client. Use as one instance per process."""

    def __init__(
        self,
        settings: LLMSettings,
        *,
        pool: PoolConfig = _DEFAULT_POOL,
        transport: httpx.AsyncBaseTransport | None = None,
    ) -> None:
        self._settings = settings
        kwargs: dict[str, Any] = {}
        if transport is not None:
            kwargs["transport"] = transport
        self._http = HttpClient(create_pooled_client(pool, **kwargs))

    @classmethod
    def from_env(cls, env: Mapping[str, str], **kwargs: Any) -> LLMClient:
        return cls(LLMSettings.from_env(env), **kwargs)

    async def chat(
        self,
        messages: Sequence[Mapping[str, Any]],
        **options: Any,
    ) -> ChatResult:
        """Send one chat completion. Raises httpx.HTTPStatusError on a non-2xx status."""
        payload: dict[str, Any] = {
            "model": self._settings.model,
            "messages": list(messages),
            **options,
        }
        url = f"{self._settings.base_url.rstrip('/')}/chat/completions"
        headers = {"Authorization": f"Bearer {self._settings.api_key}"}
        response = await self._http.post_json(url, payload, headers=headers)
        response.raise_for_status()
        return _parse_chat(response.json())

    async def aclose(self) -> None:
        await self._http.aclose()


def _parse_chat(body: Mapping[str, Any]) -> ChatResult:
    choice = body["choices"][0]
    usage = body.get("usage") or {}
    prompt = int(usage.get("prompt_tokens", 0))
    completion = int(usage.get("completion_tokens", 0))
    total = int(usage.get("total_tokens", prompt + completion))
    return ChatResult(
        text=str(choice["message"].get("content") or ""),
        finish_reason=choice.get("finish_reason"),
        prompt_tokens=prompt,
        completion_tokens=completion,
        total_tokens=total,
    )
