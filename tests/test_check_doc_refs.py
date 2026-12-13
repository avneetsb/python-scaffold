"""Documents name only real make targets and script paths (scaffold-7xi.11.6)."""

from __future__ import annotations

from pathlib import Path

from scripts.check_doc_refs import check_document, documents

MAKEFILE_TARGETS = {"lint", "verify"}


def _repo(root: Path) -> Path:
    (root / "scripts").mkdir()
    (root / "scripts" / "real.py").write_text("")
    return root


def test_docs_real_make_target_and_script_pass(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    doc = root / "README.md"
    doc.write_text("Run `make lint` and `scripts/real.py`.\n")
    assert check_document(doc, MAKEFILE_TARGETS, root) == []


def test_docs_unknown_backticked_make_target_is_reported(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    doc = root / "README.md"
    doc.write_text("Run `make deploy-prod` to ship.\n")
    errors = check_document(doc, MAKEFILE_TARGETS, root)
    assert any("make deploy-prod" in e for e in errors)


def test_docs_prose_make_is_not_a_command(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    doc = root / "README.md"
    doc.write_text("We make the call, then make reversibly the change.\n")
    assert check_document(doc, MAKEFILE_TARGETS, root) == []


def test_docs_missing_script_path_is_reported(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    doc = root / "README.md"
    doc.write_text("See `scripts/gone.py` for details.\n")
    errors = check_document(doc, MAKEFILE_TARGETS, root)
    assert any("scripts/gone.py" in e for e in errors)


def test_docs_script_path_inside_a_longer_path_is_not_checked(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    doc = root / "README.md"
    doc.write_text("Generated at `frontend/design-system/scripts/gen.mjs`.\n")
    assert check_document(doc, MAKEFILE_TARGETS, root) == []


def test_docs_history_records_are_excluded(tmp_path: Path) -> None:
    root = _repo(tmp_path)
    (root / "docs" / "adr").mkdir(parents=True)
    (root / "docs" / "adr" / "ADR-0001.md").write_text("old")
    (root / "docs" / "guide.md").parent.mkdir(exist_ok=True)
    (root / "docs" / "guide.md").write_text("current")
    (root / "CHANGELOG.md").write_text("history")
    names = {p.relative_to(root).as_posix() for p in documents(root)}
    assert "docs/guide.md" in names
    assert "docs/adr/ADR-0001.md" not in names
    assert "CHANGELOG.md" not in names
