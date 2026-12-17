"""verify_docs: every spec in docs/specs has the required sections (scaffold-ogp.6.3.2)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]


def _verify_docs() -> ModuleType:
    spec = importlib.util.spec_from_file_location("verify_docs", ROOT / "scripts/verify_docs.py")
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


COMPLETE = """# Spec: demo

## Problem
x

## Users
x

## Outcomes
x

## Non-goals
x

## Acceptance scenarios
- **Given** a run, **When** it fails, **Then** it is recorded.

## NFR budgets
x

## Risks
x

## Open questions with defaults
x
"""


def _specs(tmp_path: Path, name: str, body: str) -> Path:
    (tmp_path / "docs" / "specs").mkdir(parents=True)
    (tmp_path / "docs" / "specs" / name).write_text(body)
    return tmp_path


def test_verify_docs_specs_complete_spec_passes(tmp_path: Path) -> None:
    root = _specs(tmp_path, "demo.md", COMPLETE)
    assert _verify_docs().check_specs(root) == []


def test_verify_docs_specs_missing_section_fails(tmp_path: Path) -> None:
    root = _specs(tmp_path, "demo.md", COMPLETE.replace("## Risks\nx\n\n", ""))
    problems = _verify_docs().check_specs(root)
    assert any("Risks" in p for p in problems)


def test_verify_docs_specs_acceptance_needs_given_when_then(tmp_path: Path) -> None:
    weak = COMPLETE.replace(
        "**Given** a run, **When** it fails, **Then** it is recorded.", "it works"
    )
    root = _specs(tmp_path, "demo.md", weak)
    problems = _verify_docs().check_specs(root)
    assert any("Given/When/Then" in p for p in problems)


def test_verify_docs_specs_index_is_not_checked_as_a_spec(tmp_path: Path) -> None:
    (tmp_path / "docs" / "specs").mkdir(parents=True)
    (tmp_path / "docs" / "specs" / "README.md").write_text("# Specs\n")
    assert _verify_docs().check_specs(tmp_path) == []


def test_verify_docs_specs_no_directory_passes(tmp_path: Path) -> None:
    assert _verify_docs().check_specs(tmp_path) == []
