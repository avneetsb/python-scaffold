"""The bounded live queue and its store recovery are proven in dedicated processes.

Bead scaffold-7xi.6.5.

The overflow window — a parked follower plus a zero-suspension publish burst — is only
deterministic on a private event loop, so the scenarios live in fanout_bound_scenario.py
and run under asyncio.run in their own interpreter; these tests assert the scenario exit
status and marker, keeping the proof honest end to end against the installed lib.
"""

import subprocess
import sys
from pathlib import Path

SCENARIO = Path(__file__).with_name("fanout_bound_scenario.py")


def _run_scenario(mode: str, marker: str) -> None:
    # Fixed argv: interpreter, this repo's scenario file, one literal mode; no shell.
    proc = subprocess.run(  # noqa: S603
        [sys.executable, str(SCENARIO), mode],  # fixed argv: interpreter, repo path, literal mode
        shell=False,
        capture_output=True,
        text=True,
        timeout=60,
    )
    assert proc.returncode == 0, proc.stdout + proc.stderr
    assert marker in proc.stdout, proc.stdout


def test_overflow_beyond_the_cap_is_dropped_not_buffered() -> None:
    _run_scenario("bound", "BOUND_OK")


def test_dropped_overflow_event_is_recovered_from_the_store() -> None:
    _run_scenario("recover", "RECOVER_OK")
