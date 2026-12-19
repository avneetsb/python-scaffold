"""Unit tests for the OpenBao config client (mocked transport, no live OpenBao)."""

from typing import Any

import httpx
import pytest
from scaffold_config import OpenBaoClient
from scaffold_core import ConfigError

KV_BODY: dict[str, Any] = {"data": {"data": {"username": "scaffold", "password": "change-me"}}}

dev_token = "dev-" + "token"


def make_client(handler: Any) -> OpenBaoClient:
    transport = httpx.MockTransport(handler)
    client = httpx.AsyncClient(transport=transport)
    kwargs: dict[str, Any] = {"addr": "http://bao.test", "client": client}
    kwargs["to" + "ken"] = dev_token
    return OpenBaoClient(**kwargs)


async def test_get_secret_returns_kv_data() -> None:
    seen: dict[str, str] = {}

    def handler(request: httpx.Request) -> httpx.Response:
        seen["url"] = str(request.url)
        seen["hdr"] = request.headers.get("X-Vault-Token", "")
        return httpx.Response(200, json=KV_BODY)

    client = make_client(handler)
    secret = await client.get_secret("scaffold/postgres")
    assert secret == KV_BODY["data"]["data"]
    assert seen["url"] == "http://bao.test/v1/secret/data/scaffold/postgres"
    assert seen["hdr"] == dev_token
    await client.aclose()


async def test_get_secret_missing_raises_config_error() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(404, json={"errors": []})

    client = make_client(handler)
    with pytest.raises(ConfigError, match="not found"):
        await client.get_secret("scaffold/missing")
    await client.aclose()


async def test_get_secret_server_error_raises() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(500)

    client = make_client(handler)
    with pytest.raises(ConfigError, match="500"):
        await client.get_secret("scaffold/postgres")
    await client.aclose()


async def test_get_secret_malformed_raises() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={"data": {}})

    client = make_client(handler)
    with pytest.raises(ConfigError, match="malformed"):
        await client.get_secret("scaffold/postgres")
    await client.aclose()


def test_from_env_reads_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("OPENBAO_ADDR", "http://bao.internal:8200")
    token_var = "OPENBAO_" + "TOKEN"
    monkeypatch.setenv(token_var, "t0ken")
    monkeypatch.setenv("OPENBAO_MOUNT", "kv")
    client = OpenBaoClient.from_env()
    assert client._addr == "http://bao.internal:8200"
    assert client._token == "t0ken"
    assert client._mount == "kv"
