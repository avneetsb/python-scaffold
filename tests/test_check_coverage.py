"""Coverage ratchet: a package may not drop below its baseline (scaffold-ogp.7.1.2)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _gate() -> ModuleType:
    path = ROOT / "scripts" / "check_coverage.py"
    spec = importlib.util.spec_from_file_location("check_coverage", path)
    assert spec is not None
    assert spec.loader is not None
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
    assert problems
    assert "scaffold_core" in problems[0]


def test_check_coverage_missing_package_fails() -> None:
    base = {"scaffold_core": _row(90.0), "scaffold_db": _row(80.0)}
    problems = _gate().regressions(base, {"scaffold_core": _row(90.0)})
    assert any("scaffold_db" in p for p in problems)


def test_check_coverage_below_target_is_advisory_only() -> None:
    gate = _gate()
    assert gate.below_target({"a": _row(60.0), "b": _row(90.0)}) == ["a"]
    assert gate.regressions({"a": _row(60.0)}, {"a": _row(60.0)}) == []


def test_floor_constant_is_ninety_for_libs() -> None:
    assert _gate().LIB_FLOOR_PERCENT == 90.0


def test_floor_flags_only_the_scoped_packages_under_the_floor() -> None:
    gate = _gate()
    current = {
        "scaffold_core": _row(89.0),
        "demo_pkg": _row(10.0),
        "scaffold_db": _row(95.0),
    }
    assert gate.below_floor(current, 90.0, {"scaffold_core"}) == ["scaffold_core"]
    assert gate.below_floor(current, 90.0, set()) == []
    assert gate.below_floor(current, 90.0) == ["demo_pkg", "scaffold_core"]


def test_floor_violations_fail_even_without_a_regression() -> None:
    gate = _gate()
    baseline = {"scaffold_core": _row(89.0)}
    current = {"scaffold_core": _row(89.0)}
    assert gate.regressions(baseline, current) == []
    assert gate.below_floor(current, 90.0, {"scaffold_core"}) == ["scaffold_core"]


def test_empty_lib_set_is_a_loud_failure() -> None:
    gate = _gate()
    error = gate.vacuous_lib_error(set())
    assert error is not None
    assert "lib set is empty" in error
    assert gate.vacuous_lib_error({"scaffold_core"}) is None


def test_summary_split_counts_lib_and_service() -> None:
    gate = _gate()
    current = {"scaffold_core": _row(95.0), "demo_pkg": _row(95.0)}
    assert gate.split_counts(current, {"scaffold_core"}) == (1, 1)


def test_main_fails_loudly_when_the_lib_set_is_empty(
    monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    gate = _gate()
    monkeypatch.setattr(gate, "lib_packages", lambda: set())
    monkeypatch.setattr(gate, "measure_current", lambda: {})
    assert gate.main() == 1
    assert "lib set is empty" in capsys.readouterr().err
