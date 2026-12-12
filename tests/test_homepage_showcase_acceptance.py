"""Acceptance scenarios of docs/specs/homepage-showcase.md (bead scaffold-9nf).

Each test carries the markers ``acceptance`` and ``spec_homepage-showcase``, so
``make accept SPEC=homepage-showcase`` selects exactly these. Each test runs the check that verifies
its scenario: a Playwright end-to-end test against the running stack (``make up``), or the vitest
coverage test. The checks are invoked with a fixed argv and no shell.
"""

from __future__ import annotations

import os
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
UI_APP = "@scaffold/ui-app"
E2E_SPEC = "e2e/showcase.spec.ts"

spec_homepage_showcase = getattr(pytest.mark, "spec_homepage-showcase")
acceptance = pytest.mark.acceptance


def _pnpm() -> str:
    found = shutil.which("pnpm")
    if found is None:
        pytest.fail("pnpm is required to run the homepage showcase acceptance checks")
    return found


def _run_e2e(title: str) -> None:
    """Run one Playwright test from the showcase spec, selected by its exact title."""
    env = {**os.environ, "E2E_BASE_URL": os.environ.get("E2E_BASE_URL", "http://localhost")}
    # Fixed argv built from constants; no shell and no untrusted input.
    proc = subprocess.run(  # noqa: S603
        [
            _pnpm(), "--filter", UI_APP, "exec", "playwright", "test", E2E_SPEC,
            "-g", title, "--reporter=line",
        ],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
        env=env,
    )  # fmt: skip
    assert proc.returncode == 0, proc.stdout[-2000:] + proc.stderr[-2000:]


@acceptance
@spec_homepage_showcase
def test_homepage_shows_every_design_system_component() -> None:
    _run_e2e("the homepage returns 200 and shows a section for every design-system component")


@acceptance
@spec_homepage_showcase
def test_homepage_shows_each_ui_app_page_linking_to_it() -> None:
    _run_e2e("the homepage shows a section for each ui-app page, each linking to its page")


@acceptance
@spec_homepage_showcase
def test_unreachable_service_shows_unavailable_and_page_still_loads() -> None:
    _run_e2e("a service that is unreachable shows an unavailable state and the page still loads")


@acceptance
@spec_homepage_showcase
def test_approval_demo_completes_after_approval() -> None:
    _run_e2e("the approval demo shows the approve and reject card, and approval completes the run")


@acceptance
@spec_homepage_showcase
def test_approval_demo_reject_completes_without_publishing() -> None:
    _run_e2e("rejecting the demo run completes it without publishing")


@acceptance
@spec_homepage_showcase
def test_new_component_not_on_homepage_fails_coverage() -> None:
    """The coverage test compares the design-system export list with the committed manifest; a
    component exported but missing from the manifest fails it and is named."""
    # Fixed argv built from constants; no shell and no untrusted input.
    proc = subprocess.run(  # noqa: S603
        [_pnpm(), "--filter", UI_APP, "test", "--", "showcase-coverage"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )  # fmt: skip
    assert proc.returncode == 0, proc.stdout[-2000:] + proc.stderr[-2000:]
