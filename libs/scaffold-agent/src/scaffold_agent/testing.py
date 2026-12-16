"""Deterministic testing support: fakes and cassette record/replay (scaffold-7xi.9.6).

- FakeLLM answers from a scripted queue, or from a canned summary when built with no
  script (the LLM_MODE=fake stand-in harvested from the workflow sample's fake_mode.py;
  scaffold-ogp.4.1.5 and scaffold-qp3), and records every call it receives.
- FakeFetcher returns a deterministic page while still enforcing the SSRF guard against
  the offline resolver, so the fake run path never reaches a provider or a network.
- CassetteClient wraps a real (or mocked) LLMClient in ``record`` mode and writes
  every interaction to a JSON cassette; in ``replay`` mode it serves those
  interactions back with no network call. An unrecorded request fails loudly.

Cassettes are keyed by the request (kind, messages, options), so a replay matches
the same request the live run made. Repeated identical requests are served in
recorded order.
"""

from __future__ import annotations

import ipaddress
import json
from collections import deque
from collections.abc import AsyncGenerator, Iterable, Mapping, Sequence
from dataclasses import asdict
from pathlib import Path
from typing import Any, Literal

from scaffold_agent.llm_client import ChatResult, LLMClient, StreamDelta
from scaffold_agent.ssrf import check_url

CASSETTE_VERSION = 1


class CassetteMismatchError(LookupError):
    """Raised in replay mode when a request has no recorded interaction left."""


def _request_key(
    kind: str, messages: Sequence[Mapping[str, Any]], options: Mapping[str, Any]
) -> str:
    return json.dumps(
        {"kind": kind, "messages": list(messages), "options": dict(options)},
        sort_keys=True,
        default=str,
    )


class FakeLLM:
    """Stand-in for LLMClient: scripted responses in order, or a canned summary."""

    def __init__(self, responses: Iterable[str | ChatResult] | None = None) -> None:
        self._scripted = responses is not None
        self._responses: deque[str | ChatResult] = (
            deque(responses) if responses is not None else deque()
        )
        self.calls: list[dict[str, Any]] = []

    def _next(self, messages: Sequence[Mapping[str, Any]]) -> ChatResult:
        if self._responses:
            item = self._responses.popleft()
            if isinstance(item, ChatResult):
                return item
            return ChatResult(
                text=item,
                finish_reason="stop",
                prompt_tokens=0,
                completion_tokens=0,
                total_tokens=0,
            )
        if not self._scripted:
            prompt = messages[-1]["content"] if messages else ""
            return ChatResult(
                text=f"Fake summary ({len(prompt)} prompt chars).",
                finish_reason="stop",
                prompt_tokens=0,
                completion_tokens=0,
                total_tokens=0,
            )
        raise LookupError("FakeLLM: no scripted response left for this call")

    async def chat(self, messages: Sequence[Mapping[str, Any]], **options: Any) -> ChatResult:
        self.calls.append({"messages": list(messages), "options": dict(options)})
        return self._next(messages)

    async def chat_stream(
        self, messages: Sequence[Mapping[str, Any]], **options: Any
    ) -> AsyncGenerator[StreamDelta, None]:
        self.calls.append({"messages": list(messages), "options": dict(options)})
        result = self._next(messages)
        yield StreamDelta(text=result.text)
        yield StreamDelta(text="", finish_reason="stop")

    async def aclose(self) -> None:
        return None


_PUBLIC_STAND_IN = "93.184.216.34"


async def _offline_resolver(host: str) -> list[str]:
    """IP literals resolve to themselves; hostnames to a fixed public address (no DNS)."""
    try:
        ipaddress.ip_address(host)
    except ValueError:
        return [_PUBLIC_STAND_IN]
    return [host]


class FakeFetcher:
    """Deterministic fetch that still enforces the SSRF guard (scaffold-ogp.11.1.3)."""

    async def fetch(self, url: str) -> str:
        await check_url(url, resolver=_offline_resolver)
        return f"Deterministic page content for {url}."


class CassetteClient:
    """Record or replay chat and stream interactions through a JSON cassette."""

    def __init__(
        self,
        path: Path,
        *,
        mode: Literal["record", "replay"],
        inner: LLMClient | None = None,
    ) -> None:
        if mode == "record" and inner is None:
            raise ValueError("record mode needs an inner LLMClient")
        self._path = Path(path)
        self._mode = mode
        self._inner = inner
        self._recorded: list[dict[str, Any]] = []
        self._pending: dict[str, deque[dict[str, Any]]] = {}
        if mode == "replay":
            self._load()

    def _load(self) -> None:
        try:
            data = json.loads(self._path.read_text())
        except json.JSONDecodeError as exc:
            raise ValueError(f"cassette {self._path} is not valid JSON: {exc.msg}") from exc
        if data.get("version") != CASSETTE_VERSION:
            raise ValueError(f"unsupported cassette version in {self._path}")
        for entry in data["interactions"]:
            key = _request_key(
                entry["kind"], entry["request"]["messages"], entry["request"]["options"]
            )
            self._pending.setdefault(key, deque()).append(entry)

    def _take(
        self, kind: str, messages: Sequence[Mapping[str, Any]], options: Mapping[str, Any]
    ) -> dict[str, Any]:
        key = _request_key(kind, messages, options)
        queue = self._pending.get(key)
        if not queue:
            raise CassetteMismatchError(
                f"no recorded interaction for {kind} request in {self._path}"
            )
        response: dict[str, Any] = queue.popleft()["response"]
        return response

    def _append(
        self,
        kind: str,
        messages: Sequence[Mapping[str, Any]],
        options: Mapping[str, Any],
        response: Any,
    ) -> None:
        self._recorded.append(
            {
                "kind": kind,
                "request": {"messages": list(messages), "options": dict(options)},
                "response": response,
            }
        )

    async def chat(self, messages: Sequence[Mapping[str, Any]], **options: Any) -> ChatResult:
        if self._mode == "replay":
            return ChatResult(**self._take("chat", messages, options))
        assert self._inner is not None
        result = await self._inner.chat(messages, **options)
        self._append("chat", messages, options, asdict(result))
        return result

    async def chat_stream(
        self, messages: Sequence[Mapping[str, Any]], **options: Any
    ) -> AsyncGenerator[StreamDelta, None]:
        if self._mode == "replay":
            for item in self._take("stream", messages, options)["deltas"]:
                yield StreamDelta(**item)
            return
        assert self._inner is not None
        collected: list[StreamDelta] = []
        async for delta in self._inner.chat_stream(messages, **options):
            collected.append(delta)
            yield delta
        self._append("stream", messages, options, {"deltas": [asdict(d) for d in collected]})

    async def aclose(self) -> None:
        if self._mode != "record":
            return
        self._path.parent.mkdir(parents=True, exist_ok=True)
        document = {"version": CASSETTE_VERSION, "interactions": self._recorded}
        self._path.write_text(json.dumps(document, indent=2, sort_keys=True) + "\n")
