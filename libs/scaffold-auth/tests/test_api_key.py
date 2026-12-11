"""API-key bearer auth: hashed keys, constant-time check, rotation, one reusable dependency
(scaffold-ogp.9.2.1). Keys are never stored; only their SHA-256 digests are configured."""

from __future__ import annotations

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from scaffold_auth import hash_key, load_key_hashes, require_api_key, verify_api_key


def test_api_key_hash_is_deterministic_and_not_the_key() -> None:
    digest = hash_key("s3cret-value")
    assert digest == hash_key("s3cret-value")
    assert digest != "s3cret-value"
    assert len(digest) == 64


def test_api_key_verifies_only_the_matching_key() -> None:
    hashes = {hash_key("alpha")}
    assert verify_api_key("alpha", hashes)
    assert not verify_api_key("beta", hashes)


def test_api_key_rotation_accepts_old_and_new_during_overlap() -> None:
    hashes = {hash_key("old-key"), hash_key("new-key")}
    assert verify_api_key("old-key", hashes)
    assert verify_api_key("new-key", hashes)


def test_api_key_empty_key_set_rejects_everything() -> None:
    assert not verify_api_key("anything", set())


def test_api_key_loads_comma_separated_digests_from_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("API_KEY_HASHES", f"{hash_key('a')}, {hash_key('b')}")
    assert load_key_hashes() == {hash_key("a"), hash_key("b")}
    monkeypatch.delenv("API_KEY_HASHES", raising=False)
    assert load_key_hashes() == set()


def _app(hashes: set[str]) -> TestClient:
    app = FastAPI()
    guard = require_api_key(lambda: hashes)

    @app.get("/private", dependencies=[Depends(guard)])
    async def private() -> dict[str, str]:
        return {"ok": "yes"}

    return TestClient(app)


def test_api_key_dependency_rejects_missing_and_wrong_tokens() -> None:
    client = _app({hash_key("good")})
    assert client.get("/private").status_code == 401
    assert client.get("/private", headers={"Authorization": "Bearer bad"}).status_code == 401
    assert client.get("/private", headers={"Authorization": "Basic good"}).status_code == 401


def test_api_key_dependency_accepts_the_right_bearer_token() -> None:
    client = _app({hash_key("good")})
    resp = client.get("/private", headers={"Authorization": "Bearer good"})
    assert resp.status_code == 200
    assert resp.json() == {"ok": "yes"}
