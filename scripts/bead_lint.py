"""Lint open beads against docs/templates/BEAD_TEMPLATE.md (scaffold-ogp.6.4.7).

Every open, in-progress, or blocked bead must carry each template label in its description, and its
Definition of Done must be a command, not an empty value or a ``<placeholder>``. Closed and deferred
beads are not checked. Usage: ``python3 scripts/bead_lint.py --open`` (exit 1 on any problem).
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
CHECKED_STATUSES = ("open", "in_progress", "blocked")
# Id prefixes excluded from the lint. The scaffold-rx1 family is written by a separate planning
# process whose template fields are owned outside this repo (owner decision, 2026-12-12).
EXCLUDED_ID_PREFIXES = ("scaffold-rx1.",)
REQUIRED_LABELS = (
    "Objective:",
    "Description:",
    "Definition of Done:",
    "Context:",
    "Dependencies",
    "Predecessors",
    "Impediments:",
    "Status:",
    "Activity Log:",
    "Decisions:",
)


def _field(text: str, label: str) -> str:
    for line in text.splitlines():
        if line.startswith(label):
            return line[len(label) :].strip()
    return ""


def lint_issue(issue: dict[str, Any]) -> list[str]:
    """Problems with one bead's description. An empty list means the bead is well formed."""
    text = str(issue.get("description") or "")
    if not text.strip():
        return ["description is empty"]
    problems = [
        f"missing field '{label.rstrip(':')}'" for label in REQUIRED_LABELS if label not in text
    ]
    dod = _field(text, "Definition of Done:")
    if "Definition of Done:" in text and (not dod or dod.startswith("<")):
        problems.append("Definition of Done must be a command, not an empty value or a placeholder")
    return problems


def lint_open(issues: list[dict[str, Any]]) -> list[tuple[dict[str, Any], list[str]]]:
    """(issue, problems) for every checked-status issue that has at least one problem."""
    flagged = []
    for issue in issues:
        if issue.get("status") not in CHECKED_STATUSES:
            continue
        problems = lint_issue(issue)
        if problems:
            flagged.append((issue, problems))
    return flagged


def _load_open_issues() -> list[dict[str, Any]]:
    bd = shutil.which("bd")
    if bd is None:
        raise SystemExit("bd is required to list open beads")
    # Fixed argv with the bd binary resolved by shutil.which; no shell, no untrusted input.
    result = subprocess.run(  # noqa: S603
        [bd, "list", "--status", ",".join(CHECKED_STATUSES), "--json"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    try:
        data = json.loads(result.stdout or "[]")
    except json.JSONDecodeError as exc:
        raise SystemExit(f"bd list did not return JSON: {exc}") from exc
    issues = data if isinstance(data, list) else data.get("issues", [])
    return [i for i in issues if not str(i.get("id", "")).startswith(EXCLUDED_ID_PREFIXES)]


def main(argv: list[str]) -> int:
    if argv != ["--open"]:
        print("usage: python3 scripts/bead_lint.py --open", file=sys.stderr)
        return 2
    flagged = lint_open(_load_open_issues())
    for issue, problems in flagged:
        print(f"{issue.get('id', '?')}: " + "; ".join(problems))
    print(f"bead lint: {len(flagged)} open bead(s) with problems")
    return 1 if flagged else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
