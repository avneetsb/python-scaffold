"""Validate repo-owned skills: frontmatter, and that the commands they name are real.

Each skill is ``.agents/skills/<name>/SKILL.md`` with frontmatter ``name`` (equal to the directory)
and ``description``. Every ``make <target>`` and every ``scripts/<path>`` it mentions must exist in
the repo, so a skill cannot direct an agent to a command that is not there. Run with
``python3 scripts/check_skills.py``; exit status is non-zero on any problem.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAKE_CALL = re.compile(r"\bmake ([a-z][a-z0-9_-]*)")
SCRIPT_PATH = re.compile(r"(scripts/[A-Za-z0-9_./-]+)")
TARGET_LINE = re.compile(r"^([A-Za-z0-9_-]+):", re.MULTILINE)


def makefile_targets(makefile_text: str) -> set[str]:
    return set(TARGET_LINE.findall(makefile_text))


def _frontmatter(text: str) -> dict[str, str] | None:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None
    try:
        end = lines.index("---", 1)
    except ValueError:
        return None
    fields: dict[str, str] = {}
    for line in lines[1:end]:
        key, sep, value = line.partition(":")
        if sep:
            fields[key.strip()] = value.strip()
    return fields


def check_skill(path: Path, targets: set[str], root: Path) -> list[str]:
    text = path.read_text()
    errors: list[str] = []
    fields = _frontmatter(text)
    if fields is None:
        return [f"{path}: missing frontmatter"]
    if fields.get("name") != path.parent.name:
        errors.append(
            f"{path}: name {fields.get('name')!r} does not match directory {path.parent.name!r}"
        )
    if not fields.get("description"):
        errors.append(f"{path}: description is required")
    errors += [
        f"{path}: references make {target}, which is not a Makefile target"
        for target in sorted(set(MAKE_CALL.findall(text)))
        if target not in targets
    ]
    errors += [
        f"{path}: references {script}, which does not exist"
        for script in sorted(set(SCRIPT_PATH.findall(text)))
        if not (root / script).exists()
    ]
    return errors


REQUIRED_SECTIONS = ("When to use", "Clarify", "Steps", "Gates", "Done when")
# Skills owned by external tooling (beads, GitNexus) are exempt from the repo's section structure.
MANAGED_SKILLS = ("beads", "gitnexus")


def _is_managed(name: str) -> bool:
    return any(name == managed or name.startswith(managed + "-") for managed in MANAGED_SKILLS)


def check_sections(path: Path) -> list[str]:
    """Repo-owned skills must carry every section in REQUIRED_SECTIONS as a level-2 heading."""
    headings = set(re.findall(r"^## (.+)$", path.read_text(), re.MULTILINE))
    return [
        f"{path}: missing section {section!r}"
        for section in REQUIRED_SECTIONS
        if section not in headings
    ]


def check_all(skills_dir: Path, makefile_text: str, root: Path) -> list[str]:
    targets = makefile_targets(makefile_text)
    errors: list[str] = []
    for path in sorted(skills_dir.glob("*/SKILL.md")):
        errors.extend(check_skill(path, targets, root))
        if not _is_managed(path.parent.name):
            errors.extend(check_sections(path))
    return errors


def main() -> int:
    errors = check_all(ROOT / ".agents" / "skills", (ROOT / "Makefile").read_text(), ROOT)
    for error in errors:
        print(f"FAIL {error}", file=sys.stderr)
    if errors:
        return 1
    print("skills ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
