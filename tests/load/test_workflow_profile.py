"""Workflow load profile: exists, creates runs via /workflows (scaffold-ogp.5.3.2)."""

from __future__ import annotations

from pathlib import Path

LOAD = Path(__file__).resolve().parent


def test_workflow_locustfile_exists_and_creates_runs() -> None:
    source = (LOAD / "locustfile_workflow.py").read_text(encoding="utf-8")
    assert "/workflows/runs" in source
    assert "research-and-summarize" in source


def test_load_script_selects_the_workflow_profile() -> None:
    script = (LOAD.parents[1] / "scripts" / "load-test.sh").read_text(encoding="utf-8")
    assert "PROFILE" in script
    assert "locustfile_workflow.py" in script
