"""The battery's dormant-stage detector is pinned here (scaffold-7xi.8.6)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]


def _dormant() -> ModuleType:
    path = ROOT / "scripts" / "battery_dormant.py"
    spec = importlib.util.spec_from_file_location("battery_dormant", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_empty_services_dir_marks_service_stages_dormant(tmp_path: Path) -> None:
    dormant = _dormant()
    lines = dormant.dormant_stages(tmp_path)
    stages = [line.split(":")[0] for line in lines]
    assert "gen-api-check" in stages
    assert "api-docs-check" in stages
    assert all(line.split(": ", 1)[1] for line in lines)


def test_services_with_targets_show_no_dormant_lines(tmp_path: Path) -> None:
    dormant = _dormant()
    (tmp_path / "demo").mkdir()
    assert dormant.dormant_stages(tmp_path) == []


def test_missing_services_dir_is_dormant_not_an_error(tmp_path: Path) -> None:
    dormant = _dormant()
    lines = dormant.dormant_stages(tmp_path / "absent")
    assert lines, "a missing services/ dir must mark stages dormant, not raise"
