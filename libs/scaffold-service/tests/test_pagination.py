"""Keyset pagination: opaque cursors, bounded limits, tampered cursors are 400 (API conventions)."""

from __future__ import annotations

from typing import Annotated

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient
from scaffold_service.app import create_service_app
from scaffold_service.pagination import (
    DEFAULT_LIMIT,
    MAX_LIMIT,
    Page,
    decode_cursor,
    encode_cursor,
    limit_param,
)


def test_cursor_round_trips_a_keyset_position() -> None:
    position = {"id": 42, "created": "2026-12-13T10:00:00Z"}
    assert decode_cursor(encode_cursor(position)) == position


def test_cursor_is_opaque_url_safe_text_without_padding() -> None:
    cursor_text = encode_cursor({"id": 7})
    assert "=" not in cursor_text
    assert "+" not in cursor_text
    assert "/" not in cursor_text


def test_tampered_cursor_is_a_400_problem() -> None:
    app = create_service_app(title="svc", version="0.1.0", description="test")

    @app.get("/items")
    async def items(cursor: str | None = None) -> dict[str, object]:
        if cursor is not None:
            decode_cursor(cursor)
        return {"ok": True}

    with TestClient(app) as client:
        resp = client.get("/items", params={"cursor": "%%%not-base64"})
    assert resp.status_code == 400
    assert resp.headers["content-type"].startswith("application/problem+json")
    assert resp.json()["detail"] == "invalid cursor"


def test_cursor_that_decodes_to_a_non_object_is_rejected() -> None:
    from scaffold_service.pagination import encode_cursor as enc

    cursor_text = enc({"id": 1})
    # A JSON list, not an object, is a valid base64 token but not a keyset position.
    import base64

    listing = base64.urlsafe_b64encode(b"[1,2]").rstrip(b"=").decode()
    assert cursor_text != listing
    from fastapi import HTTPException

    with pytest.raises(HTTPException) as exc:
        decode_cursor(listing)
    assert exc.value.status_code == 400


def _limit_app() -> FastAPI:
    app = FastAPI()

    @app.get("/rows")
    async def rows(limit: Annotated[int, Depends(limit_param)]) -> dict[str, int]:
        return {"limit": limit}

    return app


def test_limit_defaults_to_fifty() -> None:
    with TestClient(_limit_app()) as client:
        assert client.get("/rows").json() == {"limit": DEFAULT_LIMIT}


@pytest.mark.parametrize("value", [0, MAX_LIMIT + 1, -3])
def test_limit_outside_one_to_two_hundred_is_rejected(value: int) -> None:
    with TestClient(_limit_app()) as client:
        resp = client.get("/rows", params={"limit": value})
    assert resp.status_code == 422


def test_page_model_carries_items_and_next_cursor() -> None:
    page = Page[int](items=[1, 2], next_cursor=encode_cursor({"id": 2}))
    assert page.model_dump()["items"] == [1, 2]
    assert decode_cursor(page.next_cursor or "") == {"id": 2}


def test_last_page_has_no_next_cursor() -> None:
    assert Page[int](items=[]).next_cursor is None
