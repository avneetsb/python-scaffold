"""Repo pre-commit hook blocks bad staged content and chains to the beads hook (scaffold-ogp.6.4.3).

Each test builds a throwaway git repo, installs scripts/hooks/pre-commit and a stub beads hook,
stages a file, and runs the hook. The hook must never be bypassed with --no-verify.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
HOOK = ROOT / "scripts" / "hooks" / "pre-commit"


def _binary(name: str) -> str:
    found = shutil.which(name)
    assert found is not None, f"{name} is required for hook tests"
    return found


def _git(repo: Path, *args: str) -> None:
    # Fixed argv from test code; the binary is resolved by shutil.which.
    subprocess.run(  # noqa: S603
        [_binary("git"), *args], cwd=repo, check=True, capture_output=True, text=True
    )


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    _git(tmp_path, "init", "-q")
    _git(tmp_path, "config", "user.email", "t@example.com")
    _git(tmp_path, "config", "user.name", "t")
    hooks = tmp_path / "scripts" / "hooks"
    hooks.mkdir(parents=True)
    shutil.copy(HOOK, hooks / "pre-commit")
    (hooks / "pre-commit").chmod(0o755)
    beads = tmp_path / ".beads" / "hooks"
    beads.mkdir(parents=True)
    stub = beads / "pre-commit"
    stub.write_text("#!/usr/bin/env sh\necho beads-hook-ran >&2\nexit 0\n")
    stub.chmod(0o755)
    return tmp_path


def _run_hook(repo: Path) -> subprocess.CompletedProcess[str]:
    # Fixed argv from test code; the binary is resolved by shutil.which.
    return subprocess.run(  # noqa: S603
        [_binary("sh"), "scripts/hooks/pre-commit"],
        cwd=repo,
        capture_output=True,
        text=True,
        check=False,
    )


def test_hooks_blocks_staged_secret(repo: Path) -> None:
    # Assembled at runtime so this source file contains no key-shaped literal.
    fake_key = "AKIA" + "ABCDEFGHIJKLMNOP"
    (repo / "config.py").write_text(f'AWS_KEY = "{fake_key}"\n')
    _git(repo, "add", "config.py")
    result = _run_hook(repo)
    assert result.returncode != 0
    assert "secret" in (result.stdout + result.stderr).lower()


def test_hooks_blocks_bad_python_style(repo: Path) -> None:
    (repo / "bad.py").write_text("import os,sys\nx=1\n")
    _git(repo, "add", "bad.py")
    result = _run_hook(repo)
    assert result.returncode != 0


def test_hooks_clean_commit_chains_to_beads_hook(repo: Path) -> None:
    (repo / "ok.py").write_text("X = 1\n")
    _git(repo, "add", "ok.py")
    result = _run_hook(repo)
    assert result.returncode == 0, result.stdout + result.stderr
    assert "beads-hook-ran" in result.stderr
