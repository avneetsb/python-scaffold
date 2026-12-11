"""Coverage ratchet: a package may not drop below its baseline (scaffold-ogp.7.1.2)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]


def _gate() -> ModuleType:
    path = ROOT / "scripts" / "check_coverage.py"
    spec = importlib.util.spec_from_file_location("check_coverage", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _row(percent: float) -> dict[str, float | int]:
    return {"percent": percent, "statements": 100, "missing": 0}


def test_check_coverage_unchanged_passes() -> None:
    base = {"scaffold_core": _row(90.0)}
    assert _gate().regressions(base, {"scaffold_core": _row(90.0)}) == []


def test_check_coverage_rise_passes() -> None:
    base = {"scaffold_core": _row(90.0)}
    assert _gate().regressions(base, {"scaffold_core": _row(95.0)}) == []


def test_check_coverage_drop_fails() -> None:
    base = {"scaffold_core": _row(90.0)}
    problems = _gate().regressions(base, {"scaffold_core": _row(89.9)})
    assert problems and "scaffold_core" in problems[0]


def test_check_coverage_missing_package_fails() -> None:
    base = {"scaffold_core": _row(90.0), "scaffold_db": _row(80.0)}
    problems = _gate().regressions(base, {"scaffold_core": _row(90.0)})
    assert any("scaffold_db" in p for p in problems)


def test_check_coverage_below_target_is_advisory_only() -> None:
    gate = _gate()
    assert gate.below_target({"a": _row(60.0), "b": _row(90.0)}) == ["a"]
    assert gate.regressions({"a": _row(60.0)}, {"a": _row(60.0)}) == []
