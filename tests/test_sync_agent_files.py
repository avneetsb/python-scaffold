"""sync_agent_files derives the agent-facing files from the repo skills (scaffold-7xi.11.5).

Fixture repos use real skill names with a matching row subset, because the script's
consistency rule is bidirectional: every skill directory needs a row and every row needs a
directory. The matrix covers copy creation, drift in all three directions (missing row,
tampered copy, orphan copy), region replacement without duplication, hand-written prose
surviving regeneration, and the committed repo being current.
"""

from __future__ import annotations

from collections.abc import Sequence
from pathlib import Path

import pytest
from scripts import sync_agent_files as saf

ROOT = Path(__file__).resolve().parents[1]

FIXTURE_ROWS = {
    "intake": saf.ROUTER_ROWS["intake"],
    "fix-bug": saf.ROUTER_ROWS["fix-bug"],
}


def _repo(tmp_path: Path, skills: Sequence[str] = ("intake", "fix-bug")) -> Path:
    for name in skills:
        skill_dir = tmp_path / ".agents" / "skills" / name
        skill_dir.mkdir(parents=True)
        (skill_dir / "SKILL.md").write_text(f"---\nname: {name}\n---\n\n# {name}\n")
    markers = f"{saf.MARK_START}\n{saf.MARK_END}\n"
    (tmp_path / "AGENTS.md").write_text(f"# Agent Instructions\n\n{markers}\n## Repository guide\n")
    copilot = tmp_path / ".github"
    copilot.mkdir()
    (copilot / "copilot-instructions.md").write_text(f"# Copilot instructions\n\n{markers}\n")
    (tmp_path / "docs" / "guides").mkdir(parents=True)
    return tmp_path


def test_write_creates_copies_workflows_and_router_blocks(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    saf.write(root, FIXTURE_ROWS)

    for name in FIXTURE_ROWS:
        copied = root / ".claude" / "skills" / name / "SKILL.md"
        assert copied.read_bytes() == (root / ".agents" / "skills" / name / "SKILL.md").read_bytes()

    workflows = (root / "docs" / "guides" / "WORKFLOWS.md").read_text()
    assert workflows.startswith("# Workflow guide")
    assert saf.MARK_START in workflows
    assert "`intake`" in workflows
    assert "`fix-bug`" in workflows
    assert "Catch-all" in workflows

    agents = (root / "AGENTS.md").read_text()
    assert agents.index(saf.MARK_START) < agents.index("## Repository guide")
    copilot = (root / ".github" / "copilot-instructions.md").read_text()
    assert "Copilot cannot load skills" in copilot
    assert saf.check(root, FIXTURE_ROWS) == []


def test_skill_directory_without_a_row_stops_write(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    new_skill = root / ".agents" / "skills" / "delta-work"
    new_skill.mkdir(parents=True)
    (new_skill / "SKILL.md").write_text("---\nname: delta-work\n---\n")
    with pytest.raises(SystemExit, match="delta-work"):
        saf.write(root, FIXTURE_ROWS)
    problems = saf.check(root, FIXTURE_ROWS)
    assert any("delta-work" in problem for problem in problems)


def test_tampered_copy_is_drift_and_write_restores_it(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    saf.write(root, FIXTURE_ROWS)
    tampered = root / ".claude" / "skills" / "intake" / "SKILL.md"
    tampered.write_text("# drifted\n")
    problems = saf.check(root, FIXTURE_ROWS)
    assert any("differs" in problem for problem in problems)
    saf.write(root, FIXTURE_ROWS)
    assert saf.check(root, FIXTURE_ROWS) == []


def test_orphan_copy_is_reported_then_pruned(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    saf.write(root, FIXTURE_ROWS)
    orphan = root / ".claude" / "skills" / "ghost"
    orphan.mkdir()
    (orphan / "SKILL.md").write_text("# ghost\n")
    problems = saf.check(root, FIXTURE_ROWS)
    assert any("orphan" in problem for problem in problems)
    saf.write(root, FIXTURE_ROWS)
    assert not orphan.exists()
    assert saf.check(root, FIXTURE_ROWS) == []


def test_regions_are_replaced_not_duplicated(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    saf.write(root, FIXTURE_ROWS)
    saf.write(root, FIXTURE_ROWS)
    agents = (root / "AGENTS.md").read_text()
    assert agents.count(saf.MARK_START) == 1
    assert agents.count(saf.MARK_END) == 1


def test_hand_written_prose_outside_markers_survives(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    saf.write(root, FIXTURE_ROWS)
    agents = root / "AGENTS.md"
    agents.write_text(agents.read_text() + "\n## Hand-written extra\n\nOwner prose stays.\n")
    assert saf.check(root, FIXTURE_ROWS) == []
    stale_region = agents.read_text().replace("### Routes", "### Deleted routes", 1)
    assert stale_region != agents.read_text(), "drift probe must actually change the region"
    assert stale_region != agents.read_text(), "drift probe must actually change the region"
    agents.write_text(stale_region)
    problems = saf.check(root, FIXTURE_ROWS)
    assert any("stale" in problem for problem in problems)


def test_missing_region_in_a_pointer_file_is_drift(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    copilot = root / ".github" / "copilot-instructions.md"
    copilot.write_text("# Copilot instructions\n\n(no markers here)\n")
    problems = saf.check(root, FIXTURE_ROWS)
    assert any("no generated region" in problem for problem in problems)


def test_committed_repo_is_current() -> None:
    assert saf.check(ROOT) == []
