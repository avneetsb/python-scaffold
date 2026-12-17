"""Agent instruction files: AGENTS.md is canonical; CLAUDE.md and the Copilot file are pointers
(scaffold-ogp.6.1.3). Shared guide sections and managed blocks live in AGENTS.md only."""

from __future__ import annotations

from pathlib import Path

from scripts.sync_agent_files import MARK_END, MARK_START, ROUTER_ROWS, match_request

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


# Router cases (scaffold-7xi.11.24, plan §5a): the hand-written part stays inside
# its line budget, every repo skill is routed and resolves, and the catch-all holds.
MAX_HANDWRITTEN_AGENTS_LINES = 200


def test_agents_handwritten_part_stays_inside_the_line_budget() -> None:
    text = _text(AGENTS)
    kept, skipping = [], False
    for line in text.splitlines():
        if line.startswith("<!-- BEGIN"):
            skipping = True
        elif line.startswith("<!-- END"):
            skipping = False
            continue
        if not skipping:
            kept.append(line)
    lines = kept
    assert len(lines) <= MAX_HANDWRITTEN_AGENTS_LINES, (
        f"hand-written AGENTS.md region is {len(lines)} lines; the plan §5a budget "
        "guards growth — move prose into docs/guides or re-pin with an owner decision"
    )


def test_every_repo_skill_is_routed_and_resolves() -> None:
    skills = {
        p.name
        for p in (ROOT / ".agents" / "skills").iterdir()
        if p.is_dir() and (p / "SKILL.md").is_file()
    }
    unrouted = skills - set(ROUTER_ROWS)
    assert not unrouted, f"skills without a router row: {sorted(unrouted)}"
    for name in ROUTER_ROWS:
        if name == "intake":
            continue
        assert (ROOT / ".agents" / "skills" / name / "SKILL.md").is_file(), name


def test_router_catchall_is_present_and_deterministic() -> None:
    assert "intake" in ROUTER_ROWS, "the catch-all row must exist"
    assert match_request("qqz zzz nonsense request") == "intake"


def test_agents_handwritten_holds_the_golden_rules() -> None:
    text = _hand_written(AGENTS)
    for phrase in (
        "open the routed `SKILL.md` before acting",
        "Clarify once with recommended defaults",
        "Never push or deploy without an explicit owner instruction",
        "go to `intake`",
    ):
        assert phrase in text, f"hand-written region lost golden rule {phrase!r}"
