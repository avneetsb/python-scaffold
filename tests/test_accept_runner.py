"""Acceptance runner: a spec's scenarios run as pytest tests and report per-scenario results
(scaffold-ogp.6.3.4). The runner is scripts/accept_runner.py; `make accept SPEC=<slug>` calls it."""

from __future__ import annotations

import importlib.util
import shutil
import subprocess
from pathlib import Path
from types import ModuleType

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _runner() -> ModuleType:
    path = ROOT / "scripts/accept_runner.py"
    spec = importlib.util.spec_from_file_location("accept_runner", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


SPEC_TEXT = """# Spec: demo

## Acceptance scenarios
- **Given** a run, **When** it fails, **Then** it is recorded.
- **Given** a worker, **When** it restarts, **Then** the run resumes.

## Risks
x
"""


def test_accept_runner_extracts_each_scenario_in_order() -> None:
    scenarios = _runner().spec_scenarios(SPEC_TEXT)
    assert scenarios == [
        "Given a run, When it fails, Then it is recorded.",
        "Given a worker, When it restarts, Then the run resumes.",
    ]


def test_accept_runner_marker_expression_selects_one_spec() -> None:
    assert _runner().marker_expression("demo") == "acceptance and spec_demo"


def test_accept_runner_rejects_unsafe_slugs() -> None:
    runner = _runner()
    assert runner.valid_slug("demo-spec-2")
    for bad in ("", "../etc", "Demo", "a b", "x/y", "-lead"):
        assert not runner.valid_slug(bad), bad


JUNIT = """<?xml version="1.0"?>
<testsuites><testsuite tests="3" failures="1" skipped="1">
<testcase classname="tests.test_demo" name="test_one[spec_demo]"/>
<testcase classname="tests.test_demo" name="test_two[spec_demo]">
<failure message="boom"/>
</testcase>
<testcase classname="tests.test_demo" name="test_three[spec_demo]"><skipped/></testcase>
</testsuite></testsuites>
"""


def test_accept_runner_parses_junit_outcomes() -> None:
    rows = _runner().parse_junit(JUNIT)
    assert rows == [
        ("tests.test_demo::test_one[spec_demo]", "PASS"),
        ("tests.test_demo::test_two[spec_demo]", "FAIL"),
        ("tests.test_demo::test_three[spec_demo]", "SKIP"),
    ]


def test_accept_runner_renders_scenario_table() -> None:
    table = _runner().render_table([("t::one", "PASS"), ("t::two", "FAIL")])
    lines = table.splitlines()
    assert lines[0].split() == ["outcome", "scenario"]
    assert "PASS" in lines[2]
    assert "t::one" in lines[2]
    assert "FAIL" in lines[3]
    assert "t::two" in lines[3]


@pytest.mark.skipif(not (ROOT / "Makefile").exists(), reason="no Makefile")
def test_accept_make_target_dispatches_to_runner() -> None:
    make = shutil.which("make")
    assert make is not None
    # Fixed argv: make resolved by shutil.which, no shell, no untrusted input.
    out = subprocess.run(  # noqa: S603
        [make, "-n", "accept", "SPEC=demo"], cwd=ROOT, capture_output=True, text=True, check=True
    ).stdout
    assert "scripts/accept_runner.py" in out
    assert "demo" in out
