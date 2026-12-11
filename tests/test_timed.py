"""scripts/timed.sh: a command runs in a time box; its failure propagates (scaffold-ogp.7.3.1)."""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TIMED = ROOT / "scripts" / "timed.sh"


def _run(*args: str) -> subprocess.CompletedProcess[str]:
    bash = shutil.which("bash")
    assert bash is not None
    # Fixed argv from test code; the binary is resolved by shutil.which.
    return subprocess.run(  # noqa: S603
        [bash, str(TIMED), *args], capture_output=True, text=True, check=False, cwd=ROOT
    )


def test_timed_passes_fast_successful_command() -> None:
    result = _run("10", "true")
    assert result.returncode == 0, result.stdout + result.stderr
    assert "timed:" in result.stdout + result.stderr


def test_timed_propagates_command_failure() -> None:
    result = _run("10", "false")
    assert result.returncode != 0


def test_timed_fails_when_over_budget() -> None:
    result = _run("1", "sleep", "2")
    assert result.returncode != 0
    assert "over budget" in result.stdout + result.stderr


def test_timed_rejects_bad_budget() -> None:
    result = _run("soon", "true")
    assert result.returncode == 2
