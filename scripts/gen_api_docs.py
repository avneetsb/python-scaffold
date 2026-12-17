"""Generate docs/API.md from the committed OpenAPI snapshots (scaffold-ogp.10.2.1).

The hand-written preamble lives in scripts/api_docs_preamble.txt; this script appends one endpoint
table per service, read from services/<name>/openapi.json. The service list is NOT hardcoded: it
is derived by scripts/sync_services.py (the single source of truth, scaffold-7xi.10.2) — the
services with a committed openapi.json. ``--check`` regenerates in memory and exits 1 if
docs/API.md differs, so the docs cannot drift from the contract.
"""

from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from types import ModuleType
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "docs" / "API.md"
PREAMBLE = ROOT / "scripts" / "api_docs_preamble.txt"
METHODS = ("get", "post", "put", "patch", "delete")


def _sync_module() -> ModuleType:
    """Load scripts/sync_services.py by path — the check_coverage.py loader pattern."""
    spec = importlib.util.spec_from_file_location(
        "sync_services", ROOT / "scripts" / "sync_services.py"
    )
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _services() -> tuple[str, ...]:
    return tuple(_sync_module().derive_clients(ROOT))


def _table(service: str, spec: dict[str, Any]) -> list[str]:
    rows = []
    for path in sorted(spec.get("paths", {})):
        for method in METHODS:
            op = spec["paths"][path].get(method)
            if op is None:
                continue
            summary = (op.get("summary") or op.get("operationId") or "").replace("|", "/")
            rows.append(f"| `{method.upper()}` | `{path}` | {summary} |")
    lines = [f"## {service}", "", f"Source: `services/{service}/openapi.json`", ""]
    if not rows:
        return [*lines, "No endpoints are declared in the snapshot.", ""]
    return [*lines, "| Method | Path | Summary |", "| --- | --- | --- |", *rows, ""]


def render() -> str:
    parts = [PREAMBLE.read_text(encoding="utf-8").rstrip("\n"), "", "## Endpoints", ""]
    for service in _services():
        snapshot = ROOT / "services" / service / "openapi.json"
        try:
            spec = json.loads(snapshot.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise SystemExit(f"cannot read OpenAPI snapshot {snapshot}: {exc}") from exc
        parts += _table(service, spec)
    return "\n".join(parts).rstrip("\n") + "\n"


def main(argv: list[str]) -> int:
    text = render()
    if argv == ["--check"]:
        current = OUTPUT.read_text(encoding="utf-8") if OUTPUT.exists() else ""
        if current != text:
            print("docs/API.md is stale; run python3 scripts/gen_api_docs.py", file=sys.stderr)
            return 1
        print("docs/API.md is up to date")
        return 0
    if argv:
        print("usage: python3 scripts/gen_api_docs.py [--check]", file=sys.stderr)
        return 2
    OUTPUT.write_text(text, encoding="utf-8")
    print(f"wrote {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
