"""docs/DOCS_AUDIT.md classifies every markdown document keep, merge or delete, with a rationale
(scaffold-ogp.10.1.1). The audit decides no deletion here; deletion is a later, reviewed step.
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIT = ROOT / "docs" / "DOCS_AUDIT.md"
ROW = re.compile(r"^\|\s*`([^`]+)`\s*\|\s*(keep|merge|delete)\s*\|\s*(.+?)\s*\|$", re.M)


def _documents() -> set[str]:
    found = {p.relative_to(ROOT).as_posix() for p in (ROOT / "docs").rglob("*.md")}
    found |= {p.name for p in ROOT.glob("*.md")}
    return found


def test_docs_audit_file_exists() -> None:
    assert AUDIT.exists(), "docs/DOCS_AUDIT.md is missing"


def test_docs_audit_classifies_every_document() -> None:
    rows = {path: verdict for path, verdict, _ in ROW.findall(AUDIT.read_text(encoding="utf-8"))}
    missing = sorted(_documents() - set(rows))
    assert not missing, f"unclassified documents: {missing}"


def test_docs_audit_every_row_has_a_rationale() -> None:
    for path, _verdict, why in ROW.findall(AUDIT.read_text(encoding="utf-8")):
        assert len(why) >= 10, f"{path}: rationale too short"
