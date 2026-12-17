"""License policy: allowlisted licenses pass, unknown licenses fail closed (scaffold-ogp.7.3.5)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]
ALLOW = {"MIT", "Apache-2.0", "BSD-3-Clause", "ISC"}


def _lic() -> ModuleType:
    path = ROOT / "scripts" / "check_licenses.py"
    spec = importlib.util.spec_from_file_location("check_licenses", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_check_licenses_allowlisted_license_passes() -> None:
    assert _lic().evaluate([("requests", "Apache-2.0")], ALLOW) == []


def test_check_licenses_unlisted_license_fails() -> None:
    problems = _lic().evaluate([("gpl-thing", "GPL-3.0-only")], ALLOW)
    assert problems
    assert "gpl-thing" in problems[0]


def test_check_licenses_or_expression_passes_if_one_alternative_is_allowed() -> None:
    assert _lic().evaluate([("dual", "GPL-3.0-only OR MIT")], ALLOW) == []


def test_check_licenses_and_expression_needs_every_part_allowed() -> None:
    assert _lic().evaluate([("mixed", "MIT AND GPL-3.0-only")], ALLOW)


def test_check_licenses_unknown_fails_closed_unless_workspace_member() -> None:
    lic = _lic()
    assert lic.evaluate([("mystery", "UNKNOWN")], ALLOW)
    assert lic.evaluate([("scaffold-core", "UNKNOWN")], ALLOW, workspace={"scaffold-core"}) == []
