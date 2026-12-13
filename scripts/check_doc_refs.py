"""Fail when a document names a make target or a scripts/ path that does not exist.

Scope: README.md, AGENTS.md, llms.txt, docs/**/*.md and the repo-owned skills. History records
(docs/adr, CHANGELOG.md, FINAL_REPORT.md) are skipped, because they describe commands that existed
when they were written. Reuses the matchers in scripts/check_skills.py rather than copying them.
Run with ``python3 -m scripts.check_doc_refs`` from the repo root; exit status is non-zero on any
problem.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

# Repo root on sys.path: lets both ``python3 scripts/check_doc_refs.py`` and ``-m`` run.
_REPO_ROOT = Path(__file__).resolve().parents[1]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))

from scripts.check_skills import makefile_targets  # noqa: E402

# Prose says "make the ..." and paths contain "scripts/" mid-word, so documents are matched only
# where a command is backticked and a script path starts a token.
DOC_MAKE_CALL = re.compile(r"`make ([a-z][a-z0-9_-]*)`")
DOC_SCRIPT_PATH = re.compile(r"(?:^|[^\w./-])(scripts/[A-Za-z0-9_./-]+)", re.MULTILINE)

ROOT = Path(__file__).resolve().parents[1]
HISTORY_PREFIXES = ("docs/adr/",)
HISTORY_FILES = ("CHANGELOG.md", "FINAL_REPORT.md")


def documents(root: Path) -> list[Path]:
    """Every in-scope Markdown or text document, relative paths excluded from history."""
    candidates = [root / "README.md", root / "AGENTS.md", root / "llms.txt"]
    candidates += sorted((root / "docs").rglob("*.md"))
    candidates += sorted((root / ".agents" / "skills").glob("*/SKILL.md"))
    kept: list[Path] = []
    for path in candidates:
        if not path.exists():
            continue
        rel = path.relative_to(root).as_posix()
        if rel.startswith(HISTORY_PREFIXES) or rel in HISTORY_FILES:
            continue
        kept.append(path)
    return kept


def check_document(path: Path, targets: set[str], root: Path) -> list[str]:
    text = path.read_text()
    errors: list[str] = []
    for target in sorted(set(DOC_MAKE_CALL.findall(text))):
        if target not in targets:
            errors.append(f"{path}: names make {target}, which is not a Makefile target")
    for script in sorted(set(DOC_SCRIPT_PATH.findall(text))):
        if not (root / script).exists():
            errors.append(f"{path}: names {script}, which does not exist")
    return errors


def check_all(root: Path) -> list[str]:
    targets = makefile_targets((root / "Makefile").read_text())
    errors: list[str] = []
    for path in documents(root):
        errors.extend(check_document(path, targets, root))
    return errors


def main() -> int:
    errors = check_all(ROOT)
    for error in errors:
        print(f"FAIL {error}", file=sys.stderr)
    if errors:
        return 1
    print("doc refs ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
