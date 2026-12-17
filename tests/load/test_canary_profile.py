"""Canary load profile: exists and exercises the runs API (scaffold-7xi.9.13).

Static source assertions only, mirroring the deleted locustfile_workflow.py test: the
battery stays offline; the live run is ``make load-test`` against a deployed service.
"""

from __future__ import annotations

from pathlib import Path

LOAD = Path(__file__).resolve().parent


def test_canary_locustfile_exists_and_exercises_runs() -> None:
    source = (LOAD / "locustfile_canary.py").read_text(encoding="utf-8")
    assert "/runs" in source
    assert "research-and-summarize" in source


def test_load_script_selects_the_canary_profile() -> None:
    script = (LOAD.parents[1] / "scripts" / "load-test.sh").read_text(encoding="utf-8")
    assert 'PROFILE="${PROFILE:-canary}"' in script
    assert "locustfile_${PROFILE}.py" in script
    assert "LOAD_SERVICE:-canary-svc" in script
