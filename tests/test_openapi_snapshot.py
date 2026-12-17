"""OpenAPI snapshot per service: contract drift fails tests (scaffold-ogp.7.2.1).

Each service's live spec must equal its committed services/<name>/openapi.json, and the change
from the committed snapshot must carry no breaking change (removed path or operation, a field that
became required, or a removed schema property). Regenerate deliberately with
``python3 scripts/openapi_snapshot.py``.
"""

from __future__ import annotations

import importlib
import importlib.util
import json
from pathlib import Path
from types import ModuleType
from typing import Any

import pytest

ROOT = Path(__file__).resolve().parents[1]
SERVICES = {
    path.parent.name: path.parent.name.replace("-", "_")
    for path in sorted(ROOT.glob("services/*/openapi.json"))
}


def _helper() -> ModuleType:
    spec = importlib.util.spec_from_file_location(
        "openapi_snapshot", ROOT / "scripts" / "openapi_snapshot.py"
    )
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _spec(paths: dict[str, Any], schemas: dict[str, Any] | None = None) -> dict[str, Any]:
    return {"paths": paths, "components": {"schemas": schemas or {}}}


def test_openapi_snapshot_flags_removed_path() -> None:
    old = _spec({"/a": {"get": {}}, "/b": {"get": {}}})
    new = _spec({"/a": {"get": {}}})
    problems = _helper().breaking_changes(old, new)
    assert any("/b" in p and "removed" in p for p in problems)


def test_openapi_snapshot_flags_removed_operation() -> None:
    old = _spec({"/a": {"get": {}, "post": {}}})
    new = _spec({"/a": {"get": {}}})
    problems = _helper().breaking_changes(old, new)
    assert any("POST /a" in p for p in problems)


def test_openapi_snapshot_flags_field_that_became_required() -> None:
    old = _spec({}, {"Item": {"properties": {"name": {}}, "required": []}})
    new = _spec({}, {"Item": {"properties": {"name": {}}, "required": ["name"]}})
    problems = _helper().breaking_changes(old, new)
    assert any("'name'" in p and "required" in p for p in problems)


def test_openapi_snapshot_flags_removed_schema_property() -> None:
    old = _spec({}, {"Item": {"properties": {"name": {}, "id": {}}, "required": []}})
    new = _spec({}, {"Item": {"properties": {"name": {}}, "required": []}})
    problems = _helper().breaking_changes(old, new)
    assert any("'id'" in p and "removed" in p for p in problems)


def test_openapi_snapshot_additive_change_is_not_breaking() -> None:
    old = _spec({"/a": {"get": {}}}, {"Item": {"properties": {"name": {}}, "required": []}})
    new = _spec(
        {"/a": {"get": {}}, "/b": {"get": {}}},
        {"Item": {"properties": {"name": {}, "note": {}}, "required": []}},
    )
    assert _helper().breaking_changes(old, new) == []


@pytest.mark.parametrize("service", sorted(SERVICES))
def test_openapi_snapshot_matches_committed(service: str) -> None:
    module = importlib.import_module(f"{SERVICES[service]}.main")
    live = module.create_app().openapi()
    committed_path = ROOT / "services" / service / "openapi.json"
    assert committed_path.exists(), f"missing {committed_path.relative_to(ROOT)}; run the generator"
    committed = json.loads(committed_path.read_text(encoding="utf-8"))
    assert _helper().breaking_changes(committed, live) == []
    assert live == committed, "live spec drifted from the snapshot; regenerate deliberately"
