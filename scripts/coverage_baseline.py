"""Record the per-package line-coverage baseline for the coverage ratchet (scaffold-ogp.7.1.1).

Runs ``coverage run -m pytest`` once per lib and service package (the pytest-cov
plugin records import-phase lines only at coverage 7.18.0/pytest-cov 7.1.0 —
scaffold-4ej) and writes ``.coverage-baseline.json``:
``{"<package>": {"percent": float, "statements": int, "missing": int}}``. The file is the starting
point the ratchet compares against; regenerate it deliberately, never to hide a drop.
Usage: ``python3 scripts/coverage_baseline.py``.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / ".coverage-baseline.json"


def _packages() -> list[tuple[str, Path, str]]:
    found: list[tuple[str, Path, str]] = []
    for base in ("libs", "services"):
        for pkg_dir in sorted((ROOT / base).iterdir()):
            src = pkg_dir / "src"
            if not src.is_dir():
                continue
            found += [
                (pkg_dir.name, pkg_dir, module.name)
                for module in sorted(src.iterdir())
                if module.is_dir() and (module / "__init__.py").exists()
            ]
    return found


def _measure(pkg_dir: Path, module: str, report: Path) -> dict[str, float | int]:
    uv = shutil.which("uv")
    if uv is None:
        raise SystemExit("uv is required for the coverage baseline")
    cov_file = report.with_suffix(".coverage")
    env = {**os.environ, "COVERAGE_FILE": str(cov_file)}
    # Fixed argv; the binaries are resolved by shutil.which; no shell.
    subprocess.run(  # noqa: S603
        [uv, "run", "coverage", "run", "-m", "pytest", str(pkg_dir / "tests"), "-q"],
        cwd=ROOT,
        check=False,
        capture_output=True,
        text=True,
        env=env,
    )
    subprocess.run(  # noqa: S603
        [uv, "run", "coverage", "json", "-o", str(report), f"--include=*/{module}/*"],
        cwd=ROOT,
        check=False,
        capture_output=True,
        text=True,
        env=env,
    )
    if not report.exists():
        return {"percent": 0.0, "statements": 0, "missing": 0}
    try:
        totals = json.loads(report.read_text())["totals"]
    except (json.JSONDecodeError, KeyError) as exc:
        raise SystemExit(f"coverage report for {module} is unreadable: {exc}") from exc
    return {
        "percent": round(float(totals["percent_covered"]), 2),
        "statements": int(totals["num_statements"]),
        "missing": int(totals["missing_lines"]),
    }


def main() -> int:
    baseline: dict[str, dict[str, float | int]] = {}
    with tempfile.TemporaryDirectory() as tmp:
        for _name, pkg_dir, module in _packages():
            if not (pkg_dir / "tests").is_dir():
                continue
            baseline[module] = _measure(pkg_dir, module, Path(tmp) / f"{module}.json")
            print(f"{module}: {baseline[module]['percent']}%")
    OUTPUT.write_text(json.dumps(baseline, indent=2, sort_keys=True) + "\n")
    print(f"wrote {OUTPUT.relative_to(ROOT)} ({len(baseline)} packages)")
    return 0 if baseline else 1


if __name__ == "__main__":
    sys.exit(main())
