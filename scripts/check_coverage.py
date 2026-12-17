"""Coverage ratchet gate (scaffold-ogp.7.1.2).

A package may not drop below its committed baseline in .coverage-baseline.json, and a package that
disappears fails. The 85% per-package target is advisory: packages under it are listed,
never failed.
Re-measures with the same discovery and measurement as scripts/coverage_baseline.py.
Libs carry an absolute floor (90%); callers such as scripts/template_canary.sh pass a
generated-service floor with --floor-service. Exit 0 = no regression, no floor violation.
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
# Absolute floor for libs/ packages (scaffold-7xi.7.9); services take caller-supplied floors.
LIB_FLOOR_PERCENT = 90.0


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


def lib_packages() -> set[str]:
    """Modules whose source tree lives under libs/ (services are everything else)."""
    cov = _baseline_module()
    return {
        module
        for _name, pkg_dir, module in cov._packages()
        if pkg_dir.is_relative_to(ROOT / "libs")
    }


def vacuous_lib_error(libs: set[str]) -> str | None:
    """Message when the lib set resolves empty (a vacuous floor proves nothing)."""
    if libs:
        return None
    return "lib set is empty: package discovery is broken; the lib floor would be vacuous"


def split_counts(current: dict[str, Any], libs: set[str]) -> tuple[int, int]:
    """(lib, service) package counts of the current measurement (scaffold-7xi.7.14)."""
    lib_count = len(libs & set(current))
    return lib_count, len(current) - lib_count


def below_floor(current: dict[str, Any], floor: float, names: set[str] | None = None) -> list[str]:
    """Packages whose percent sits under ``floor``; restricted to ``names`` when given."""
    scoped = {n: r for n, r in current.items() if names is None or n in names}
    return sorted(name for name, row in scoped.items() if row["percent"] < floor)


def _baseline_module() -> ModuleType:
    spec = importlib.util.spec_from_file_location(
        "coverage_baseline", ROOT / "scripts" / "coverage_baseline.py"
    )
    assert spec is not None
    assert spec.loader is not None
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


# C901 accepted: CLI guards, floor parsing and the regression report in one entry.
def main() -> int:  # noqa: C901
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

    service_floor: float | None = None
    argv = sys.argv[1:]
    if "--floor-service" in argv:
        try:
            service_floor = float(argv[argv.index("--floor-service") + 1])
        except (IndexError, ValueError):
            print("--floor-service expects a number", file=sys.stderr)
            return 2

    scope: set[str] | None = None
    if "--floor-scope" in argv:
        try:
            scope = {part for part in argv[argv.index("--floor-scope") + 1].split(",") if part}
        except IndexError:
            print("--floor-scope expects comma-separated module names", file=sys.stderr)
            return 2

    libs = lib_packages()
    vacuous = vacuous_lib_error(libs)
    if vacuous:
        print(vacuous, file=sys.stderr)
        return 1
    lib_n, service_n = split_counts(current, libs)
    floors = [
        f"{name}: {current[name]['percent']}% is below the {LIB_FLOOR_PERCENT}% lib floor"
        for name in below_floor(current, LIB_FLOOR_PERCENT, libs)
    ]
    if service_floor is not None:
        services = (set(current) - libs) if scope is None else (scope & set(current))
        floors += [
            f"{name}: {current[name]['percent']}% is below the {service_floor}% service floor"
            for name in below_floor(current, service_floor, services)
        ]
    for line in floors:
        print(f"FLOOR {line}")

    for name in below_target(current):
        print(f"advisory: {name} is below the {TARGET_PERCENT}% target")
    print(
        f"coverage gate: {len(problems)} regression(s), {len(floors)} floor violation(s) "
        f"across {len(baseline)} baseline package(s) (lib {lib_n}, service {service_n})"
    )
    return 1 if problems or floors else 0


if __name__ == "__main__":
    sys.exit(main())
