"""Changed paths map to the smallest sufficient make targets (scaffold-ogp.6.4.4)."""

from __future__ import annotations

import importlib.util
import re
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]


def _gates() -> ModuleType:
    path = ROOT / "scripts" / "changed_gates.py"
    spec = importlib.util.spec_from_file_location("changed_gates", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_changed_gates_python_change_runs_lint_and_unit_tests() -> None:
    assert _gates().plan(["libs/scaffold-core/src/scaffold_core/x.py"]) == ["lint-py", "test-unit"]


def test_changed_gates_frontend_change_runs_js_lint_and_typecheck() -> None:
    assert _gates().plan(["frontend/ui-app/src/App.tsx"]) == ["lint-js", "typecheck"]


def test_changed_gates_docs_change_runs_docs_gate() -> None:
    assert _gates().plan(["docs/guides/USAGE.md"]) == ["docs-check"]


def test_changed_gates_unknown_path_falls_back_to_fast_tier() -> None:
    assert _gates().plan(["mystery/file.bin"]) == ["check"]


def test_changed_gates_every_planned_target_exists_in_makefile() -> None:
    makefile = (ROOT / "Makefile").read_text(encoding="utf-8")
    defined = set(re.findall(r"^([A-Za-z0-9_][A-Za-z0-9_.-]*)\s*:(?!=)", makefile, re.M))
    gates = _gates()
    samples = [
        "libs/a/x.py",
        "frontend/ui-app/a.tsx",
        "docs/a.md",
        "README.md",
        "unknown.bin",
    ]
    for path in samples:
        for target in gates.plan([path]):
            assert target in defined, f"{target} (from {path}) is not a Makefile target"
