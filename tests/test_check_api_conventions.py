"""The API-conventions gate's fixtures: one passing shape, one failure per rule (scaffold-7xi.7.1).

The documents mirror what FastAPI + scaffold_service actually emit (probed
2026-12-17): the ``limit`` query parameter carries ``{"type": "integer",
"minimum": 1, "maximum": 200, "default": 50}``, the list response refs a
``Page_Item_`` schema whose ``items`` property is an array, and every 422 refs
``Problem`` under ``application/problem+json``.
"""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import ModuleType
from typing import Any

ROOT = Path(__file__).resolve().parents[1]


def _helper() -> ModuleType:
    spec = importlib.util.spec_from_file_location(
        "check_api_conventions", ROOT / "scripts" / "check_api_conventions.py"
    )
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


PROBLEM_MEDIA_TYPE = "application/problem+json"


def _problem_response() -> dict[str, Any]:
    return {
        "content": {PROBLEM_MEDIA_TYPE: {"schema": {"$ref": "#/components/schemas/Problem"}}},
        "description": "Validation Error",
    }


def _schemas() -> dict[str, Any]:
    return {
        "Problem": {"type": "object", "properties": {"title": {"type": "string"}}},
        "Item": {"type": "object", "properties": {"id": {"type": "integer"}}},
        "Page_Item_": {
            "type": "object",
            "properties": {
                "items": {"type": "array", "items": {"$ref": "#/components/schemas/Item"}},
                "next_cursor": {"type": ["string", "null"]},
            },
        },
    }


def _limit_param(*, maximum: Any = 200, schema_type: Any = "integer") -> dict[str, Any]:
    schema: dict[str, Any] = {"type": schema_type, "minimum": 1, "default": 50}
    if maximum is not None:
        schema["maximum"] = maximum
    return {"in": "query", "name": "limit", "required": False, "schema": schema}


def _page_response() -> dict[str, Any]:
    return {
        "content": {"application/json": {"schema": {"$ref": "#/components/schemas/Page_Item_"}}},
        "description": "Successful Response",
    }


def _doc(operation: dict[str, Any], *, path: str = "/items") -> dict[str, Any]:
    return {"paths": {path: {"get": operation}}, "components": {"schemas": _schemas()}}


def test_compliant_list_endpoint_passes() -> None:
    helper = _helper()
    operation = {
        "parameters": [_limit_param()],
        "responses": {"200": _page_response(), "422": _problem_response()},
    }
    assert helper.convention_violations(_doc(operation)) == []


def test_list_endpoint_without_limit_fails() -> None:
    helper = _helper()
    operation = {"responses": {"200": _page_response(), "422": _problem_response()}}
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "limit" in problems[0]


def test_unbounded_limit_fails() -> None:
    helper = _helper()
    operation = {
        "parameters": [_limit_param(maximum=None)],
        "responses": {"200": _page_response(), "422": _problem_response()},
    }
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "unbounded" in problems[0]


def test_limit_maximum_above_the_adr_bound_fails() -> None:
    helper = _helper()
    operation = {
        "parameters": [_limit_param(maximum=500)],
        "responses": {"200": _page_response(), "422": _problem_response()},
    }
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "exceeds" in problems[0]


def test_limit_of_a_non_integer_type_fails() -> None:
    helper = _helper()
    operation = {
        "parameters": [_limit_param(schema_type="string")],
        "responses": {"200": _page_response(), "422": _problem_response()},
    }
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "integer" in problems[0]


def test_bare_array_response_is_a_list_and_needs_a_limit() -> None:
    helper = _helper()
    array_response = {
        "content": {
            "application/json": {
                "schema": {"type": "array", "items": {"$ref": "#/components/schemas/Item"}}
            }
        },
        "description": "Successful Response",
    }
    without_limit = helper.convention_violations(
        _doc({"responses": {"200": array_response, "422": _problem_response()}})
    )
    assert any("limit" in problem for problem in without_limit)
    with_limit = helper.convention_violations(
        _doc({"parameters": [_limit_param()], "responses": {"200": array_response}})
    )
    assert with_limit == []


def test_error_response_with_the_wrong_media_type_fails() -> None:
    helper = _helper()
    operation = {
        "parameters": [_limit_param()],
        "responses": {
            "200": _page_response(),
            "422": _problem_response(),
            "500": {"content": {"application/json": {"schema": {}}}, "description": "Error"},
        },
    }
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "500" in problems[0]
    assert PROBLEM_MEDIA_TYPE in problems[0]


def test_error_response_without_content_fails() -> None:
    helper = _helper()
    operation = {"responses": {"503": {"description": "Service Unavailable"}}}
    problems = helper.convention_violations(_doc(operation))
    assert len(problems) == 1
    assert "503" in problems[0]


def test_non_list_endpoint_only_needs_problem_errors() -> None:
    helper = _helper()
    operation = {
        "responses": {
            "200": {
                "content": {"application/json": {"schema": {"type": "object"}}},
                "description": "Successful Response",
            },
            "404": _problem_response(),
        }
    }
    assert helper.convention_violations(_doc(operation, path="/ping")) == []


def test_empty_document_passes() -> None:
    helper = _helper()
    assert helper.convention_violations({"paths": {}, "components": {"schemas": {}}}) == []


def test_path_level_limit_parameter_counts() -> None:
    helper = _helper()
    document = _doc({"responses": {"200": _page_response(), "422": _problem_response()}})
    document["paths"]["/items"]["parameters"] = [_limit_param()]
    assert helper.convention_violations(document) == []


def test_every_offending_operation_is_reported() -> None:
    helper = _helper()
    document = {
        "paths": {
            "/a": {"get": {"responses": {"200": _page_response()}}},
            "/b": {"get": {"responses": {"200": _page_response(), "500": {"description": "x"}}}},
        },
        "components": {"schemas": _schemas()},
    }
    problems = helper.convention_violations(document)
    assert any("GET /a" in problem and "limit" in problem for problem in problems)
    assert any("GET /b" in problem and "limit" in problem for problem in problems)
    assert any("GET /b" in problem and "500" in problem for problem in problems)


def test_main_flags_a_failing_snapshot(tmp_path: Path) -> None:
    helper = _helper()
    service = tmp_path / "services" / "bad-svc"
    service.mkdir(parents=True)
    document = _doc({"responses": {"200": _page_response()}})
    (service / "openapi.json").write_text(json.dumps(document), encoding="utf-8")
    assert helper.main([], tmp_path) == 1


def test_main_passes_an_empty_services_tree(tmp_path: Path) -> None:
    helper = _helper()
    (tmp_path / "services").mkdir()
    assert helper.main([], tmp_path) == 0
