"""OpenAPI advertises problem details, not FastAPI's HTTPValidationError (scaffold-7xi.2.10)."""

from __future__ import annotations

import json

from fastapi import FastAPI
from scaffold_service.app import create_service_app


def _app_with_typed_route() -> FastAPI:
    app = create_service_app(title="t", version="0.0.0", description="d")

    @app.get("/items/{n}")
    async def item(n: int) -> dict[str, int]:
        return {"n": n}

    return app


def test_openapi_problem_schema_no_operation_references_http_validation_error() -> None:
    schema = _app_with_typed_route().openapi()
    assert "HTTPValidationError" not in json.dumps(schema)
    assert "ValidationError" not in schema["components"]["schemas"]


def test_openapi_problem_schema_defines_problem_component() -> None:
    schema = _app_with_typed_route().openapi()
    problem = schema["components"]["schemas"]["Problem"]
    assert {"type", "title", "status"} <= set(problem["properties"])


def test_openapi_problem_schema_422_uses_problem_json() -> None:
    schema = _app_with_typed_route().openapi()
    response = schema["paths"]["/items/{n}"]["get"]["responses"]["422"]
    assert list(response["content"]) == ["application/problem+json"]
    assert response["content"]["application/problem+json"]["schema"] == {
        "$ref": "#/components/schemas/Problem"
    }


def test_openapi_problem_schema_served_document_matches() -> None:
    app = _app_with_typed_route()
    schema = app.openapi()
    assert app.openapi() is schema
