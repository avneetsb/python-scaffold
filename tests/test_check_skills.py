"""Repo skills are well-formed and reference real commands (scaffold-ogp.6.1.1)."""

from __future__ import annotations

from pathlib import Path

from scripts.check_skills import (
    _is_managed,
    check_all,
    check_sections,
    check_skill,
    makefile_targets,
)

MAKEFILE = "all:\n\ttrue\n\nlint:\n\truff check .\n\nnew-service:\n\ttrue\n"


def _skill(root: Path, name: str, body: str) -> Path:
    directory = root / "skills" / name
    directory.mkdir(parents=True)
    path = directory / "SKILL.md"
    path.write_text(body)
    return path


def _doc(name: str = "demo", description: str = "Does a thing.", extra: str = "") -> str:
    return f"---\nname: {name}\ndescription: {description}\n---\n\n{extra}\n"


def test_skills_valid_skill_passes(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(extra="Run `make lint` before committing."))
    assert check_skill(path, makefile_targets(MAKEFILE), tmp_path) == []


def test_skills_missing_frontmatter_is_reported(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", "# no frontmatter\n")
    assert check_skill(path, makefile_targets(MAKEFILE), tmp_path) != []


def test_skills_name_must_match_the_directory(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(name="other"))
    errors = check_skill(path, makefile_targets(MAKEFILE), tmp_path)
    assert any("does not match directory" in e for e in errors)


def test_skills_description_is_required(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", "---\nname: demo\n---\n\nbody\n")
    assert any("description" in e for e in check_skill(path, makefile_targets(MAKEFILE), tmp_path))


def test_skills_unknown_make_target_is_reported(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(extra="Run `make deploy-prod`."))
    errors = check_skill(path, makefile_targets(MAKEFILE), tmp_path)
    assert any("make deploy-prod" in e for e in errors)


def test_skills_missing_script_path_is_reported(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(extra="Run scripts/gone.py first."))
    errors = check_skill(path, makefile_targets(MAKEFILE), tmp_path)
    assert any("scripts/gone.py" in e for e in errors)


def test_skills_empty_skills_directory_passes(tmp_path: Path) -> None:
    (tmp_path / "skills").mkdir()
    assert check_all(tmp_path / "skills", MAKEFILE, tmp_path) == []


FULL_SECTIONS = (
    "## When to use\n\nx\n\n## Clarify\n\nx\n\n## Steps\n\nx\n\n"
    "## Gates\n\nx\n\n## Done when\n\nx\n"
)


def test_skills_section_structure_passes_when_all_present(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(extra=FULL_SECTIONS))
    assert check_sections(path) == []


def test_skills_section_structure_names_each_missing_section(tmp_path: Path) -> None:
    path = _skill(tmp_path, "demo", _doc(extra="## When to use\n\nx\n"))
    missing = check_sections(path)
    assert len(missing) == 4
    assert any("'Done when'" in message for message in missing)
    assert not any("'When to use'" in message for message in missing)


def test_skills_managed_skills_are_exempt_from_sections() -> None:
    assert _is_managed("beads")
    assert _is_managed("gitnexus-cli")
    assert not _is_managed("intake")
    assert not _is_managed("beadsboard")


def test_skills_check_all_reports_sections_for_repo_skills(tmp_path: Path) -> None:
    _skill(tmp_path, "intake", _doc(name="intake", extra="no sections here"))
    errors = check_all(tmp_path / "skills", MAKEFILE, tmp_path)
    assert any("missing section" in e for e in errors)
