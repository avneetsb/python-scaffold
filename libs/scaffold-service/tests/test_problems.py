"""Problem-details responses: media type, members and correlation id (API conventions)."""

from __future__ import annotations

import json

from scaffold_core.correlation import bind_correlation_id
from scaffold_service.problems import (
    DEFAULT_PROBLEM_TYPE,
    PROBLEM_MEDIA_TYPE,
    Problem,
    problem_body,
    problem_response,
)


def test_response_uses_the_problem_media_type_and_status() -> None:
    response = problem_response(status=404, title="Not found")
    assert response.status_code == 404
    assert response.media_type == PROBLEM_MEDIA_TYPE
    assert response.headers["content-type"] == "application/problem+json"


def test_required_members_are_present_and_optional_ones_are_omitted_when_unset() -> None:
    body = problem_body(status=400, title="Bad request")
    assert body == {"type": DEFAULT_PROBLEM_TYPE, "title": "Bad request", "status": 400}


def test_optional_members_are_included_when_given() -> None:
    body = problem_body(
        status=422,
        title="Validation failed",
        detail="quantity must be positive",
        type_="https://example.test/problems/quantity",
        instance="/orders/42",
    )
    assert body["type"] == "https://example.test/problems/quantity"
    assert body["detail"] == "quantity must be positive"
    assert body["instance"] == "/orders/42"


def test_correlation_id_is_the_extension_member_when_bound() -> None:
    with bind_correlation_id("req-abc-123"):
        body = problem_body(status=500, title="Internal error")
    assert body["correlation_id"] == "req-abc-123"


def test_correlation_id_is_absent_outside_a_request() -> None:
    body = problem_body(status=500, title="Internal error")
    assert "correlation_id" not in body


def test_extensions_are_merged_and_cannot_be_hidden() -> None:
    body = problem_body(status=409, title="Conflict", extensions={"retry_after": 5})
    assert body["retry_after"] == 5


def test_response_body_is_valid_json_with_the_bound_correlation_id() -> None:
    with bind_correlation_id("req-xyz"):
        response = problem_response(status=503, title="Unavailable", detail="cache down")
    payload = json.loads(bytes(response.body))
    assert payload["status"] == 503
    assert payload["detail"] == "cache down"
    assert payload["correlation_id"] == "req-xyz"


def test_problem_model_documents_the_members_for_openapi() -> None:
    schema = Problem.model_json_schema()
    # RFC 9457 section 3.1: "type" is optional and defaults to "about:blank".
    assert set(schema["required"]) == {"title", "status"}
    assert {"type", "detail", "instance", "correlation_id"} <= set(schema["properties"])
