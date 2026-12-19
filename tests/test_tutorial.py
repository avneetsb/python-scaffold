"""Execute the tutorial's marked command blocks in a throwaway copy of the tree.

Marker contract (docs/guides/TUTORIAL_FIRST_SERVICE.md): a fenced bash block
marked ``<!-- tutorial: run -->`` executes on every battery run; one marked
``<!-- tutorial: stack -->`` executes only when RUN_INTEGRATION=1 (it needs
the live compose stack). The copy reuses scripts/template_canary.sh's helper
(``git ls-files -co --exclude-standard | rsync``), so uncommitted edits
travel with it and ignored build dirs (.venv, node_modules) do not.

Blocks run from script files, never ``bash -c`` strings: the bodies come
from a tracked repo document, and script form keeps bash tracebacks
line-accurate. ``bash`` resolves to an absolute path once at import.

Two tutorial fences are deliberately unmarked: ``make check`` and
``uv run pytest`` ARE the battery tiers this test lives inside — re-running
them in a nested copy would double the wall-clock and prove nothing the
battery does not already prove (the canary covers generated-service tests).


"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
from collections.abc import Iterator
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
TUTORIAL = ROOT / "docs" / "guides" / "TUTORIAL_FIRST_SERVICE.md"
RUN_INTEGRATION = os.environ.get("RUN_INTEGRATION") == "1"
BASH = shutil.which("bash") or "/bin/bash"

MARKER_RE = re.compile(r"<!-- tutorial:\s*(run|stack)\s*-->\s*\n```bash\n(.*?)```", re.DOTALL)
BLOCK_TIMEOUT_S = 1800

pytestmark = pytest.mark.skipif(
    not (ROOT / ".git").exists(), reason="the copy helper needs a git working tree"
)

_BLOCKS: list[tuple[str, str]] = [
    (kind, body.strip()) for kind, body in MARKER_RE.findall(TUTORIAL.read_text())
]


def _run_script(script: Path, cwd: Path) -> subprocess.CompletedProcess[str]:
    # Fixed argv: bash resolved via shutil.which, script path from pytest tmp; the block body
    # is tracked repo content executed deliberately — no shell string, no untrusted input.
    return subprocess.run(  # noqa: S603
        [BASH, str(script)],
        cwd=cwd,
        capture_output=True,
        text=True,
        timeout=BLOCK_TIMEOUT_S,
    )


def _remove_stack_containers(work_tree: Path) -> None:
    """Remove containers the tutorial's stack block started in its temporary tree.

    Filtered by the compose working-directory label, so the developer's own stack (same
    compose project name) is never touched. Volumes are left alone for the same reason.
    """
    docker = shutil.which("docker")
    if docker is None:
        return
    listed = subprocess.run(  # noqa: S603
        [
            docker,
            "ps",
            "-a",
            "-q",
            "--filter",
            f"label=com.docker.compose.project.working_dir={work_tree}",
        ],
        capture_output=True,
        text=True,
        timeout=60,
    )
    ids = listed.stdout.split()
    if ids:
        subprocess.run([docker, "rm", "-f", *ids], capture_output=True, text=True, timeout=120)  # noqa: S603


def test_markers_are_present() -> None:
    kinds = [kind for kind, _ in _BLOCKS]
    assert kinds.count("run") >= 3, "expected the setup, generate and contract blocks marked run"
    assert kinds.count("stack") >= 2, "expected the migration and run-it blocks marked stack"


@pytest.fixture(scope="module")
def work_tree(tmp_path_factory: pytest.TempPathFactory) -> Iterator[Path]:
    base = tmp_path_factory.mktemp("tutorial-canary")
    work = base / "tree"
    work.mkdir()
    copy_script = base / "copy-tree.sh"
    copy_script.write_text(
        f'cd "{ROOT}"\n'
        "git ls-files -co --exclude-standard | rsync -a --files-from=- "
        f'"{ROOT}/" "{work}/"\n'
    )
    copied = _run_script(copy_script, base)
    assert copied.returncode == 0, f"tree copy failed:\n{copied.stderr[-2000:]}"
    yield work
    shutil.rmtree(base, ignore_errors=True)


@pytest.mark.parametrize(
    "block",
    _BLOCKS,
    ids=[f"{i:02d}-{kind}" for i, (kind, _) in enumerate(_BLOCKS, 1)],
)
def test_tutorial_block(work_tree: Path, block: tuple[str, str], tmp_path: Path) -> None:
    kind, body = block
    if kind == "stack" and not RUN_INTEGRATION:
        pytest.skip("needs the live stack; set RUN_INTEGRATION=1")
    script = tmp_path / "block.sh"
    script.write_text(body + "\n")
    try:
        result = _run_script(script, work_tree)
    finally:
        if kind == "stack":
            _remove_stack_containers(work_tree)
    assert result.returncode == 0, (
        f"tutorial block ({kind}) failed with {result.returncode}:\n"
        f"stdout:\n{result.stdout[-2000:]}\nstderr:\n{result.stderr[-2000:]}"
    )
