"""make adr: append the next-numbered ADR section and its index row (scaffold-ogp.6.4.6)."""

from __future__ import annotations

import importlib.util
from pathlib import Path
from types import ModuleType

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _adr() -> ModuleType:
    path = ROOT / "scripts" / "new_adr.py"
    spec = importlib.util.spec_from_file_location("new_adr", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


BASE = """# ADRs

## Index

| ADR  | Title       | Status   |
| ---- | ----------- | -------- |
| 0001 | First       | Accepted |
| 0002 | Second      | Accepted |

## ADR-0001 — First

body one

## ADR-0002 — Second

body two
"""


def test_adr_next_number_follows_the_highest_existing() -> None:
    assert _adr().next_number(BASE) == 3


def test_adr_appends_section_and_index_row() -> None:
    out = _adr().add_adr(BASE, "Use a queue", date="2026-12-12", deciders="tester")
    assert "| 0003 | Use a queue |" in out
    assert "## ADR-0003 — Use a queue" in out
    assert out.startswith(BASE.split("\n## ADR-0001")[0])
    assert out.count("## ADR-0003") == 1


def test_adr_never_rewrites_existing_sections() -> None:
    out = _adr().add_adr(BASE, "Another", date="2026-12-12", deciders="tester")
    assert "## ADR-0001 — First\n\nbody one" in out
    assert "## ADR-0002 — Second\n\nbody two" in out


def test_adr_rejects_empty_title() -> None:
    with pytest.raises(ValueError, match="an ADR needs a title"):
        _adr().add_adr(BASE, "   ", date="2026-12-12", deciders="tester")
