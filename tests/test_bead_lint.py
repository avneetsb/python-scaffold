"""Open beads carry every template field and a real Definition of Done command
(scaffold-ogp.6.4.7)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]


def _lint() -> ModuleType:
    path = ROOT / "scripts" / "bead_lint.py"
    spec = importlib.util.spec_from_file_location("bead_lint", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


COMPLETE = """Objective: Malformed beads are caught.
Description: Lint the description fields.
Definition of Done: uv run pytest tests/test_bead_lint.py -q
Context: Plan: plan/x.md.
Dependencies (hard, bd edges): none
Predecessors (soft order): none
Impediments: none known
Status: open
Activity Log: created.
Decisions: none yet
"""


def _issue(description: str, status: str = "open") -> dict[str, str]:
    return {"id": "scaffold-test", "status": status, "description": description}


def test_bead_lint_complete_bead_has_no_problems() -> None:
    assert _lint().lint_issue(_issue(COMPLETE)) == []


def test_bead_lint_flags_missing_definition_of_done() -> None:
    text = COMPLETE.replace("Definition of Done: uv run pytest tests/test_bead_lint.py -q\n", "")
    problems = _lint().lint_issue(_issue(text))
    assert any("Definition of Done" in p for p in problems)


def test_bead_lint_flags_placeholder_definition_of_done() -> None:
    text = COMPLETE.replace(
        "Definition of Done: uv run pytest tests/test_bead_lint.py -q",
        "Definition of Done: <machine-checkable acceptance criteria>",
    )
    problems = _lint().lint_issue(_issue(text))
    assert any("Definition of Done" in p and "command" in p for p in problems)


def test_bead_lint_flags_empty_description() -> None:
    assert _lint().lint_issue(_issue("")) != []


def test_bead_lint_only_open_beads_are_checked() -> None:
    lint = _lint()
    issues = [_issue("", status="closed"), _issue(COMPLETE, status="open"), _issue("", "blocked")]
    flagged = lint.lint_open(issues)
    assert [item["status"] for item, _ in flagged] == ["blocked"]
