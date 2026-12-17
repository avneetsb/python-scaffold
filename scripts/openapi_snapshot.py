"""OpenAPI snapshots and the breaking-change check for each service (scaffold-ogp.7.2.1).

``breaking_changes(old, new)`` lists what a consumer would break on: a removed path, a removed
operation, a schema property that is gone, or a field that became required. Additive changes are
not breaking. ``--write`` regenerates services/<name>/openapi.json from the live app, which is how
a deliberate contract change is recorded.
"""

from __future__ import annotations

import importlib
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]


def _service_packages() -> list[tuple[str, str]]:
    """(directory name, import module) for every services/* package; empty is valid."""
    root = ROOT / "services"
    if not root.is_dir():
        return []
    return [
        (p.name, p.name.replace("-", "_")) for p in sorted(root.iterdir()) if (p / "src").is_dir()
    ]


HTTP_METHODS = ("get", "put", "post", "delete", "patch", "options", "head", "trace")


def breaking_changes(old: dict[str, Any], new: dict[str, Any]) -> list[str]:
    problems: list[str] = []
    old_paths = old.get("paths", {})
    new_paths = new.get("paths", {})
    problems += [f"removed path {path}" for path in sorted(old_paths) if path not in new_paths]
    problems += [
        f"removed operation {method.upper()} {path}"
        for path, item in sorted(old_paths.items())
        if path in new_paths
        for method in HTTP_METHODS
        if method in item and method not in new_paths[path]
    ]
    old_schemas = old.get("components", {}).get("schemas", {})
    new_schemas = new.get("components", {}).get("schemas", {})
    problems += [
        f"removed schema {name}" for name in sorted(old_schemas) if name not in new_schemas
    ]
    for name, schema in sorted(old_schemas.items()):
        if name not in new_schemas:
            continue
        new_schema = new_schemas[name]
        problems += [
            f"removed property '{prop}' from {name}"
            for prop in sorted(schema.get("properties", {}))
            if prop not in new_schema.get("properties", {})
        ]
        problems += [
            f"field '{prop}' became required in {name}"
            for prop in sorted(
                set(new_schema.get("required", [])) - set(schema.get("required", []))
            )
        ]
    return problems


def _live_spec(module_name: str) -> dict[str, Any]:
    module = importlib.import_module(f"{module_name}.main")
    return dict(module.create_app().openapi())


def write_snapshots() -> int:
    for service, module_name in _service_packages():
        target = ROOT / "services" / service / "openapi.json"
        target.write_text(
            json.dumps(_live_spec(module_name), indent=2, sort_keys=True) + "\n", encoding="utf-8"
        )
        print(f"wrote {target.relative_to(ROOT)}")
    return 0


def main(argv: list[str]) -> int:
    if argv == ["--write"]:
        return write_snapshots()
    print("usage: python3 scripts/openapi_snapshot.py --write", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
