"""Advertise the problem-details error schema in OpenAPI (scaffold-7xi.2.10).

FastAPI documents validation failures as ``HTTPValidationError`` under ``application/json``, but
the runtime handler returns ``application/problem+json``. This module rewrites the generated schema
so that every 422 and 5xx response references the ``Problem`` model with the media type the
handler actually sends, and removes the FastAPI validation schemas.
"""

from __future__ import annotations

from typing import Any

from fastapi import FastAPI

from scaffold_service.problems import PROBLEM_MEDIA_TYPE, Problem

PROBLEM_REF = "#/components/schemas/Problem"
REPLACED_SCHEMAS = ("HTTPValidationError", "ValidationError")
PROBLEM_STATUS_PREFIXES = ("5",)


def apply_problem_schema(schema: dict[str, Any]) -> dict[str, Any]:
    """Mutate an OpenAPI document so error responses advertise the Problem schema."""
    components = schema.setdefault("components", {}).setdefault("schemas", {})
    problem = Problem.model_json_schema(ref_template="#/components/schemas/{model}")
    components.update(problem.pop("$defs", {}))
    components["Problem"] = problem
    for name in REPLACED_SCHEMAS:
        components.pop(name, None)
    for path_item in schema.get("paths", {}).values():
        for operation in path_item.values():
            if not isinstance(operation, dict):
                continue
            for status, response in operation.get("responses", {}).items():
                if status == "422" or status.startswith(PROBLEM_STATUS_PREFIXES):
                    response["content"] = {PROBLEM_MEDIA_TYPE: {"schema": {"$ref": PROBLEM_REF}}}
    return schema


def install_problem_openapi(app: FastAPI) -> None:
    """Wrap ``app.openapi`` so the served document is rewritten once, on first generation."""
    original = app.openapi

    def openapi() -> dict[str, Any]:
        if app.openapi_schema is None:
            apply_problem_schema(original())
        return original()

    app.openapi = openapi  # type: ignore[method-assign]
