"""Coverage ratchet gate (scaffold-ogp.7.1.2).

A package may not drop below its committed baseline in .coverage-baseline.json, and a package that
disappears fails. The 85% per-package target is advisory: packages under it are listed,
never failed.
Re-measures with the same discovery and measurement as scripts/coverage_baseline.py.
Exit 0 = no regression, 1 = regression.
"""

from __future__ import annotations

import importlib.util
import json
import sys
import tempfile
from pathlib import Path
from types import ModuleType
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
BASELINE = ROOT / ".coverage-baseline.json"
TARGET_PERCENT = 85.0


def regressions(baseline: dict[str, Any], current: dict[str, Any]) -> list[str]:
    problems: list[str] = []
    for package, base in sorted(baseline.items()):
        if package not in current:
            problems.append(f"{package}: missing from current measurement")
            continue
        now = current[package]["percent"]
        if now < base["percent"]:
            problems.append(f"{package}: {now}% is below baseline {base['percent']}%")
    return problems


def below_target(current: dict[str, Any], target: float = TARGET_PERCENT) -> list[str]:
    return sorted(name for name, row in current.items() if row["percent"] < target)


def _baseline_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location(
        "coverage_baseline", ROOT / "scripts" / "coverage_baseline.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def measure_current() -> dict[str, Any]:
    cov = _baseline_module()
    current: dict[str, Any] = {}
    with tempfile.TemporaryDirectory() as tmp:
        for _name, pkg_dir, module in cov._packages():
            if not (pkg_dir / "tests").is_dir():
                continue
            current[module] = cov._measure(pkg_dir, module, Path(tmp) / f"{module}.json")
    return current


def main() -> int:
    if not BASELINE.exists():
        print(
            "no .coverage-baseline.json; run python3 scripts/coverage_baseline.py", file=sys.stderr
        )
        return 1
    try:
        baseline = json.loads(BASELINE.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"unreadable {BASELINE.name}: {exc}", file=sys.stderr)
        return 1
    current = measure_current()
    problems = regressions(baseline, current)
    for line in problems:
        print(f"REGRESSION {line}")
    for name in below_target(current):
        print(f"advisory: {name} is below the {TARGET_PERCENT}% target")
    print(
        f"coverage gate: {len(problems)} regression(s) across {len(baseline)} baseline package(s)"
    )
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
