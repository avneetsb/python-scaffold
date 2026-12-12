"""Dependency license gate (scaffold-ogp.7.3.5).

Python packages come from ``pip-licenses``; Node packages from ``pnpm licenses list --json``. A
license passes when it is on licenses/allowlist.txt. Rules:

* ``;`` separates classifier values that name the same license (pip-licenses joins them), so it is
  treated as an alternative.
* ``A OR B`` passes if one alternative is allowed; ``A AND B`` needs every part allowed.
* A package listed in licenses/exceptions.txt with status ``reviewed`` passes (license text read).
  Status ``pending-owner`` keeps failing and says so: the owner must accept or replace it.
* Unknown licenses fail closed, except this workspace's own packages.

Exit 1 on any violation.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
ALLOWLIST = ROOT / "licenses" / "allowlist.txt"
EXCEPTIONS = ROOT / "licenses" / "exceptions.txt"
WORKSPACE = {
    "example-service",
    "ml-service",
    "workflow-service",
    "ui-app",
    "design-system",
    "scaffold-core",
    "scaffold-config",
    "scaffold-db",
    "scaffold-cache",
    "scaffold-queue",
    "scaffold-logging",
    "scaffold-http",
    "scaffold-service",
    "scaffold-agent",
    "scaffold-auth",
}


def load_allowlist() -> set[str]:
    lines = ALLOWLIST.read_text(encoding="utf-8").splitlines()
    return {line.strip() for line in lines if line.strip() and not line.startswith("#")}


def load_exceptions() -> dict[str, str]:
    """Package name -> status ("reviewed" or "pending-owner") from licenses/exceptions.txt."""
    out: dict[str, str] = {}
    for line in EXCEPTIONS.read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        name, status, _reason = (part.strip() for part in line.split("|", 2))
        out[name] = status
    return out


def _allowed_term(term: str, allow: set[str]) -> bool:
    # Try the exact spelling first: some license names contain parentheses of their own.
    exact = term.strip()
    return exact in allow or exact.strip("()").strip() in allow


def _allowed_expr(expr: str, allow: set[str]) -> bool:
    # An exact whole-expression match first: some names carry parentheses of their own.
    if expr.strip() in allow:
        return True
    cleaned = expr.strip().strip("()").strip()
    alternatives = [part for chunk in cleaned.split(";") for part in chunk.split(" OR ")]
    return any(
        all(_allowed_term(term, allow) for term in alt.split(" AND ")) for alt in alternatives
    )


def evaluate(
    entries: list[tuple[str, str]],
    allow: set[str],
    workspace: set[str] = WORKSPACE,
    exceptions: dict[str, str] | None = None,
) -> list[str]:
    """Violations: packages whose license is not allowed and not reviewed."""
    decided = load_exceptions() if exceptions is None else exceptions
    problems: list[str] = []
    for name, license_expr in entries:
        if name in workspace and license_expr in ("UNKNOWN", ""):
            continue
        if decided.get(name) == "reviewed":
            continue
        if _allowed_expr(license_expr, allow):
            continue
        note = " (pending owner review)" if decided.get(name) == "pending-owner" else ""
        problems.append(f"{name}: license '{license_expr}' is not on the allowlist{note}")
    return problems


def _parse(raw: str, source: str) -> Any:
    try:
        return json.loads(raw)
    except json.JSONDecodeError as exc:
        raise SystemExit(f"{source} did not return JSON: {exc}") from exc


def _python_entries() -> list[tuple[str, str]]:
    uv = shutil.which("uv")
    if uv is None:
        raise SystemExit("uv is required for the Python license scan")
    # Fixed argv; the binary is resolved by shutil.which; no shell.
    out = subprocess.run(  # noqa: S603
        [uv, "run", "pip-licenses", "--format=json"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    rows = _parse(out.stdout, "pip-licenses")
    return [(str(row["Name"]), str(row["License"])) for row in rows]


def _node_entries() -> list[tuple[str, str]]:
    pnpm = shutil.which("pnpm")
    if pnpm is None:
        return []
    # Fixed argv; the binary is resolved by shutil.which; no shell.
    out = subprocess.run(  # noqa: S603
        [pnpm, "licenses", "list", "--json"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    entries: list[tuple[str, str]] = []
    for license_name, packages in _parse(out.stdout, "pnpm licenses").items():
        for pkg in packages:
            entries.append((str(pkg.get("name", "?")), str(license_name)))
    return entries


def main() -> int:
    entries = _python_entries() + _node_entries()
    problems = evaluate(entries, load_allowlist())
    for line in problems:
        print(f"LICENSE {line}")
    print(f"license gate: {len(problems)} violation(s) across {len(entries)} package(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
