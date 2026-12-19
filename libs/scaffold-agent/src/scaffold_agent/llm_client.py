"""Thin OpenAI-compatible chat-completions client (LLM client design).

One LLM access pattern for the runtime: an async client on pooled scaffold-http
speaking ``POST {base_url}/chat/completions``. The endpoint is configured by
``LLM_BASE_URL``, ``LLM_API_KEY`` and ``LLM_MODEL``, so a local oMLX server or a
cloud provider is an environment change, not a code change.

Chat completions is a POST and therefore is never retried by HttpClient, so a
retry can never repeat a completion the server already billed. Streaming uses
the same pooled client directly and is parsed from Server-Sent Events.
"""

from __future__ import annotations

import json
from collections.abc import AsyncGenerator, Mapping, Sequence
from contextlib import AbstractAsyncContextManager, nullcontext
from dataclasses import dataclass
from typing import Any, Protocol

import httpx
from scaffold_core.pooling import PoolConfig
from scaffold_http.client import HttpClient, create_pooled_client

_REQUIRED_ENV = ("LLM_BASE_URL", "LLM_API_KEY", "LLM_MODEL")
_DEFAULT_POOL = PoolConfig(name="llm", max_size=10)
_DONE = "[DONE]"


class LLMGate(Protocol):
    """Admission control around each LLM call (implemented by scaffold_agent.limiter.Limiter)."""

    def acquire(self, tokens: int = 0) -> AbstractAsyncContextManager[None]: ...


class LLMSettingsError(ValueError):
    """Raised when a required LLM setting is missing from the environment."""


class LLMStreamError(RuntimeError):
    """Raised when the server reports an error in the middle of a stream."""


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


@dataclass(frozen=True)
class StreamDelta:
    """One typed piece of a streamed completion. ``text`` may be empty on the final event."""

    text: str
    finish_reason: str | None = None


class LLMClient:
    """Async chat-completions client. Use as one instance per process."""

    def __init__(
        self,
        settings: LLMSettings,
        *,
        pool: PoolConfig = _DEFAULT_POOL,
        transport: httpx.AsyncBaseTransport | None = None,
        limiter: LLMGate | None = None,
    ) -> None:
        self._settings = settings
        self._limiter = limiter
        kwargs: dict[str, Any] = {}
        if transport is not None:
            kwargs["transport"] = transport
        self._raw = create_pooled_client(pool, **kwargs)
        self._http = HttpClient(self._raw)

    @classmethod
    def from_env(cls, env: Mapping[str, str], **kwargs: Any) -> LLMClient:
        return cls(LLMSettings.from_env(env), **kwargs)

    def _endpoint(self) -> str:
        return f"{self._settings.base_url.rstrip('/')}/chat/completions"

    def _admission(
        self, messages: Sequence[Mapping[str, Any]], options: Mapping[str, Any]
    ) -> AbstractAsyncContextManager[None]:
        if self._limiter is None:
            return nullcontext()
        return self._limiter.acquire(tokens=_estimate_tokens(messages, options))

    def _headers(self) -> dict[str, str]:
        return {"Authorization": f"Bearer {self._settings.api_key}"}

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
        async with self._admission(messages, options):
            response = await self._http.post_json(
                self._endpoint(), payload, headers=self._headers()
            )
            response.raise_for_status()
            return _parse_chat(response.json())

    async def chat_stream(
        self,
        messages: Sequence[Mapping[str, Any]],
        **options: Any,
    ) -> AsyncGenerator[StreamDelta, None]:
        """Yield typed deltas as the server streams them.

        Ends at ``data: [DONE]``. A server error event raises LLMStreamError.
        Closing the iterator early closes the HTTP response.
        """
        payload: dict[str, Any] = {
            "model": self._settings.model,
            "messages": list(messages),
            "stream": True,
            **options,
        }
        async with (
            self._admission(messages, options),
            self._raw.stream(
                "POST", self._endpoint(), json=payload, headers=self._headers()
            ) as response,
        ):
            response.raise_for_status()
            async for line in response.aiter_lines():
                data = _sse_data(line)
                if data is None:
                    continue
                if data == _DONE:
                    return
                event = _decode_event(data)
                if "error" in event:
                    raise LLMStreamError(_error_message(event["error"]))
                for choice in event.get("choices") or []:
                    delta = choice.get("delta") or {}
                    content = delta.get("content") or ""
                    finish = choice.get("finish_reason")
                    if content or finish:
                        yield StreamDelta(text=content, finish_reason=finish)

    async def aclose(self) -> None:
        await self._raw.aclose()


def _estimate_tokens(messages: Sequence[Mapping[str, Any]], options: Mapping[str, Any]) -> int:
    """Pre-call estimate: about four characters per prompt token, plus the completion budget."""
    prompt_chars = len(json.dumps(list(messages), default=str))
    return prompt_chars // 4 + 1 + int(options.get("max_tokens") or 0)


def _sse_data(line: str) -> str | None:
    """The payload of one SSE ``data:`` line, or None for comments, blanks and other fields."""
    if not line or line.startswith(":"):
        return None
    if line.startswith("data:"):
        return line[len("data:") :].strip()
    return None


def _decode_event(data: str) -> Mapping[str, Any]:
    """Decode one SSE JSON payload; a malformed payload is a stream error, not a raw ValueError."""
    try:
        decoded = json.loads(data)
    except json.JSONDecodeError as exc:
        raise LLMStreamError(f"malformed stream event: {exc.msg}") from exc
    if not isinstance(decoded, Mapping):
        raise LLMStreamError("stream event is not a JSON object")
    return decoded


def _error_message(error: Any) -> str:
    if isinstance(error, Mapping):
        return str(error.get("message") or error)
    return str(error)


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
