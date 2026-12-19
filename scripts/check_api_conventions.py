"""API-conventions gate over the committed OpenAPI snapshots (API conventions).

Two rules, both from API conventions ("API conventions: problem details, cursor
pagination, idempotency keys"):

1. Every list endpoint declares a bounded ``limit`` query parameter: an integer
   schema whose ``maximum`` is at most 200, the API-conventions page-size bound.
2. Every declared 4xx/5xx response advertises ``application/problem+json``
   (RFC 9457), the media type the platform error handlers actually send.

A list endpoint is an operation whose 200 response schema resolves to a bare
JSON array or to an object with an ``items`` array property — the ``Page``
shape ``scaffold_service.pagination`` emits. FastAPI renders the template's
``limit_param`` dependency as integer with minimum 1, maximum 200 and default
50; the bound must be visible in the parameter's own schema.

The gate runs over every ``services/*/openapi.json``;
``scripts/template_canary.sh`` calls it over the generated service's snapshot.
An empty ``services/`` passes with a note: the canary is what proves generated
output. Stdlib only, so the battery and CI can run it with a bare ``python3``.

Usage: ``python3 scripts/check_api_conventions.py``
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]

HTTP_METHODS = ("get", "put", "post", "delete", "patch", "options", "head", "trace")
PROBLEM_MEDIA_TYPE = "application/problem+json"
ERROR_STATUS_RE = re.compile(r"^[45][0-9]{2}$")
MAX_LIMIT = 200  # API conventions: the page size is bounded to 1..200.
_SCHEMA_REF_PREFIX = "#/components/schemas/"
_MAX_REF_HOPS = 10


def _as_list(value: Any) -> list[Any]:
    """The value as a list, or empty when a malformed document carries something else."""
    return value if isinstance(value, list) else []


def _resolve(schema: Any, schemas: dict[str, Any]) -> Any:
    """Follow local ``$ref`` chains so a ``Page`` reference is inspected as its model."""
    hops = 0
    while isinstance(schema, dict) and isinstance(schema.get("$ref"), str):
        ref = schema["$ref"]
        if not ref.startswith(_SCHEMA_REF_PREFIX) or hops >= _MAX_REF_HOPS:
            break
        schema = schemas.get(ref.rsplit("/", 1)[-1], {})
        hops += 1
    return schema


def _is_list_schema(schema: Any) -> bool:
    """True for a bare array or an object whose ``items`` property is an array (Page)."""
    if not isinstance(schema, dict):
        return False
    if schema.get("type") == "array":
        return True
    properties = schema.get("properties")
    items = properties.get("items") if isinstance(properties, dict) else None
    return isinstance(items, dict) and items.get("type") == "array"


def _is_list_endpoint(operation: dict[str, Any], schemas: dict[str, Any]) -> bool:
    """True when the operation's 200 response returns a collection under any media type."""
    responses = operation.get("responses")
    response = responses.get("200") if isinstance(responses, dict) else None
    content = response.get("content") if isinstance(response, dict) else None
    if not isinstance(content, dict):
        return False
    for media in content.values():
        schema = media.get("schema") if isinstance(media, dict) else None
        if _is_list_schema(_resolve(schema, schemas)):
            return True
    return False


def _find_limit(parameters: list[Any]) -> dict[str, Any] | None:
    """The ``limit`` query parameter, declared at operation or path-item level."""
    for parameter in parameters:
        if (
            isinstance(parameter, dict)
            and parameter.get("name") == "limit"
            and parameter.get("in") == "query"
        ):
            return parameter
    return None


def _limit_problem(operation: dict[str, Any], path_item: dict[str, Any], label: str) -> str | None:
    """The API-conventions violation for a missing or unbounded ``limit``, else None."""
    parameters = [*_as_list(path_item.get("parameters")), *_as_list(operation.get("parameters"))]
    limit = _find_limit(parameters)
    if limit is None:
        return (
            f"{label}: list endpoint has no 'limit' query parameter "
            "(API conventions require a bounded page size)"
        )
    schema = limit.get("schema")
    if not isinstance(schema, dict):
        return (
            f"{label}: 'limit' parameter has no schema "
            "(API conventions require a bounded page size)"
        )
    declared = schema.get("type")
    if isinstance(declared, str):
        types = [declared]
    elif isinstance(declared, list):
        types = [item for item in declared if isinstance(item, str)]
    else:
        types = []
    if "integer" not in types:
        return f"{label}: 'limit' parameter is not an integer (API conventions)"
    maximum = schema.get("maximum")
    if isinstance(maximum, bool) or not isinstance(maximum, (int, float)):
        return (
            f"{label}: 'limit' parameter is unbounded (no maximum; "
            f"API-conventions bound is 1..{MAX_LIMIT})"
        )
    if maximum > MAX_LIMIT:
        return (
            f"{label}: 'limit' maximum {maximum} exceeds the API-conventions bound of {MAX_LIMIT}"
        )
    return None


# C901 accepted: per-operation, per-response enumeration over the document.
def convention_violations(document: dict[str, Any]) -> list[str]:  # noqa: C901
    """Return every API-conventions violation in one OpenAPI document, as readable lines."""
    problems: list[str] = []
    components = document.get("components")
    schemas = components.get("schemas", {}) if isinstance(components, dict) else {}
    if not isinstance(schemas, dict):
        schemas = {}
    paths = document.get("paths")
    if not isinstance(paths, dict):
        return problems
    for path, path_item in sorted(paths.items()):
        if not isinstance(path_item, dict):
            continue
        for method in HTTP_METHODS:
            operation = path_item.get(method)
            if not isinstance(operation, dict):
                continue
            label = f"{method.upper()} {path}"
            responses = operation.get("responses")
            if isinstance(responses, dict):
                for status_code, response in sorted(responses.items()):
                    if not ERROR_STATUS_RE.match(str(status_code)):
                        continue
                    content = response.get("content") if isinstance(response, dict) else None
                    if not isinstance(content, dict) or PROBLEM_MEDIA_TYPE not in content:
                        problems.append(
                            f"{label}: response {status_code} does not advertise "
                            f"{PROBLEM_MEDIA_TYPE} (RFC 9457)"
                        )
            if _is_list_endpoint(operation, schemas):
                violation = _limit_problem(operation, path_item, label)
                if violation is not None:
                    problems.append(violation)
    return problems


def check_snapshot(snapshot: Path) -> list[str]:
    """Read one committed snapshot and return its violations."""
    try:
        document = json.loads(snapshot.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        return [f"unreadable snapshot ({exc})"]
    if not isinstance(document, dict):
        return ["snapshot is not a JSON object"]
    return convention_violations(document)


def main(argv: list[str], root: Path | None = None) -> int:
    if argv:
        print("usage: python3 scripts/check_api_conventions.py", file=sys.stderr)
        return 2
    base = ROOT if root is None else root
    services = base / "services"
    snapshots = sorted(services.glob("*/openapi.json")) if services.is_dir() else []
    if not snapshots:
        print(
            "api-conventions: no services/*/openapi.json snapshots to check; "
            "the template canary proves generated output"
        )
        return 0
    failed = 0
    for snapshot in snapshots:
        problems = check_snapshot(snapshot)
        if problems:
            failed += 1
            print(f"{snapshot.relative_to(base)}:")
            for problem in problems:
                print(f"  - {problem}")
        else:
            print(f"{snapshot.relative_to(base)}: ok")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
