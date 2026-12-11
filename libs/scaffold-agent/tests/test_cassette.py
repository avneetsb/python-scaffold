"""Deterministic testing of agent workflows: FakeLLM and cassette record/replay.

Cassettes are JSON files recorded by a live run (or a mocked one) and replayed in
tests. Replay makes no network call and fails loudly on an unrecorded request.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import httpx
import pytest
from scaffold_agent.llm_client import ChatResult, LLMClient, LLMSettings, StreamDelta
from scaffold_agent.testing import CassetteClient, CassetteMismatchError, FakeLLM

MESSAGES: list[dict[str, Any]] = [{"role": "user", "content": "hi"}]


def _settings() -> LLMSettings:
    return LLMSettings(base_url="http://llm.test/v1", api_key="sk-test", model="qwen-test")


def _completion(text: str) -> dict[str, Any]:
    return {
        "choices": [
            {"index": 0, "message": {"role": "assistant", "content": text}, "finish_reason": "stop"}
        ],
        "usage": {"prompt_tokens": 5, "completion_tokens": 2, "total_tokens": 7},
    }


async def test_cassette_fake_llm_returns_scripted_responses_in_order() -> None:
    fake = FakeLLM(
        [
            "first",
            ChatResult(
                text="second",
                finish_reason="stop",
                prompt_tokens=1,
                completion_tokens=1,
                total_tokens=2,
            ),
        ]
    )
    first = await fake.chat(MESSAGES)
    second = await fake.chat(MESSAGES, temperature=0)
    assert first.text == "first"
    assert second.text == "second"
    assert fake.calls[1]["options"] == {"temperature": 0}
    with pytest.raises(LookupError, match="no scripted response"):
        await fake.chat(MESSAGES)


async def test_cassette_fake_llm_streams_scripted_text() -> None:
    fake = FakeLLM(["hello"])
    deltas = [d async for d in fake.chat_stream(MESSAGES)]
    assert all(isinstance(d, StreamDelta) for d in deltas)
    assert "".join(d.text for d in deltas) == "hello"
    assert deltas[-1].finish_reason == "stop"


async def test_cassette_record_then_replay_needs_no_network(tmp_path: Path) -> None:
    path = tmp_path / "chat.json"
    live = LLMClient(
        _settings(),
        transport=httpx.MockTransport(
            lambda request: httpx.Response(200, json=_completion("recorded reply"))
        ),
    )
    recorder = CassetteClient(path, mode="record", inner=live)
    recorded = await recorder.chat(MESSAGES, temperature=0)
    await recorder.aclose()
    await live.aclose()

    assert recorded.text == "recorded reply"
    data = json.loads(path.read_text())
    assert data["version"] == 1
    assert len(data["interactions"]) == 1

    replayer = CassetteClient(path, mode="replay")
    replayed = await replayer.chat(MESSAGES, temperature=0)
    await replayer.aclose()

    assert replayed == recorded


async def test_cassette_replay_records_and_replays_streams(tmp_path: Path) -> None:
    path = tmp_path / "stream.json"
    sse = (
        'data: {"choices": [{"delta": {"content": "Hel"}, "finish_reason": null}]}\n\n'
        'data: {"choices": [{"delta": {"content": "lo"}, "finish_reason": "stop"}]}\n\n'
        "data: [DONE]\n\n"
    )
    live = LLMClient(
        _settings(),
        transport=httpx.MockTransport(lambda request: httpx.Response(200, content=sse.encode())),
    )
    recorder = CassetteClient(path, mode="record", inner=live)
    recorded = [d async for d in recorder.chat_stream(MESSAGES)]
    await recorder.aclose()
    await live.aclose()

    replayer = CassetteClient(path, mode="replay")
    replayed = [d async for d in replayer.chat_stream(MESSAGES)]
    await replayer.aclose()

    assert replayed == recorded
    assert "".join(d.text for d in replayed) == "Hello"


async def test_cassette_replay_rejects_an_unrecorded_request(tmp_path: Path) -> None:
    path = tmp_path / "chat.json"
    path.write_text(json.dumps({"version": 1, "interactions": []}))
    replayer = CassetteClient(path, mode="replay")
    with pytest.raises(CassetteMismatchError, match="no recorded interaction"):
        await replayer.chat(MESSAGES)
    await replayer.aclose()


async def test_cassette_record_mode_requires_inner_client(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="inner"):
        CassetteClient(tmp_path / "x.json", mode="record")


async def test_cassette_malformed_file_fails_with_its_path(tmp_path: Path) -> None:
    path = tmp_path / "broken.json"
    path.write_text("{not json")
    with pytest.raises(ValueError, match=r"broken\.json is not valid JSON"):
        CassetteClient(path, mode="replay")
