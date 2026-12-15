"""Agent instruction files: AGENTS.md is canonical; CLAUDE.md and the Copilot file are pointers
(scaffold-ogp.6.1.3). Shared guide sections and managed blocks live in AGENTS.md only."""

from __future__ import annotations

from pathlib import Path

from scripts.sync_agent_files import MARK_END, MARK_START

ROOT = Path(__file__).resolve().parents[1]
AGENTS = ROOT / "AGENTS.md"
POINTERS = (ROOT / "CLAUDE.md", ROOT / ".github" / "copilot-instructions.md")
MAX_POINTER_LINES = 40

# Sections whose content must exist once, in AGENTS.md, and nowhere else.
CANONICAL_ONLY = (
    "## Build & Test",
    "## Architecture Overview",
    "## Conventions & Patterns",
    "## Commands",
    "## Layout",
    "BEGIN BEADS INTEGRATION",
    "gitnexus:start",
)


def _text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _hand_written(path: Path) -> str:
    """The pointer file without its generated router region (scaffold-7xi.11.5)."""
    text = _text(path)
    start = text.find(MARK_START)
    if start == -1:
        return text
    end = text.find(MARK_END)
    stop = end + len(MARK_END) if end != -1 else len(text)
    return (text[:start] + text[stop:]).strip()


def test_agent_instructions_pointers_are_short_and_link_to_agents() -> None:
    for pointer in POINTERS:
        text = _hand_written(pointer)
        assert len(text.splitlines()) <= MAX_POINTER_LINES, pointer.name
        assert "AGENTS.md" in text, f"{pointer.name} must link to AGENTS.md"


def test_agent_instructions_shared_sections_are_not_duplicated() -> None:
    for pointer in POINTERS:
        text = _hand_written(pointer)
        for marker in CANONICAL_ONLY:
            assert marker not in text, f"{pointer.name} duplicates '{marker}' from AGENTS.md"


def test_agent_instructions_agents_md_owns_each_shared_block_once() -> None:
    text = _text(AGENTS)
    owned = ("### Architecture", "### Conventions", "BEGIN BEADS INTEGRATION", "gitnexus:start")
    for marker in owned:
        assert text.count(marker) == 1, f"AGENTS.md must contain '{marker}' exactly once"


def test_agent_instructions_claude_import() -> None:
    """CLAUDE.md imports AGENTS.md on its own line so Claude Code loads the canonical rules."""
    lines = _text(ROOT / "CLAUDE.md").splitlines()
    assert "@AGENTS.md" in lines, "CLAUDE.md must import AGENTS.md with an @AGENTS.md line"
