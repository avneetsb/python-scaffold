"""Session-start context: every agent session starts oriented (scaffold-ogp.6.4.5).

The script prints four sections (ready beads, git status, last verify result, service list). The
three tool configs keep their existing beads hook and gain one session-start entry for it.
"""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import ModuleType

ROOT = Path(__file__).resolve().parents[1]
CONFIGS = {
    ".codex/hooks.json": "SessionStart-like",
    ".cursor/hooks.json": "sessionStart",
    ".claude/settings.json": "SessionStart",
}


def _context() -> ModuleType:
    path = ROOT / "scripts" / "agent_context.py"
    spec = importlib.util.spec_from_file_location("agent_context", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_agent_context_renders_four_sections() -> None:
    text = _context().render(
        ready=["scaffold-ogp.1 a task"],
        status=" M file.py",
        verify="battery ok 2026-12-12",
        services=["canary-service", "demo-service"],
    )
    for heading in ("## Ready beads", "## Git status", "## Last verify", "## Services"):
        assert heading in text, heading
    assert "scaffold-ogp.1 a task" in text
    assert "canary-service" in text


def test_agent_context_handles_empty_inputs() -> None:
    text = _context().render(ready=[], status="", verify="none recorded", services=[])
    assert "none" in text.lower()


def _has_context_hook(entries: object) -> bool:
    return "agent_context.py" in json.dumps(entries)


def test_agent_context_wired_into_all_three_tools_and_keeps_beads_hook() -> None:
    for rel in CONFIGS:
        data = json.loads((ROOT / rel).read_text(encoding="utf-8"))
        assert "bd " in json.dumps(data), f"{rel} lost its beads hook"
        assert _has_context_hook(data), f"{rel} is not wired to agent_context.py"


def test_router_block_is_compact_and_covers_the_catchall() -> None:
    mod = _context()
    agents = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    block = mod.router_block(agents)
    lines = [ln for ln in block.splitlines() if ln.strip()]
    # The 40-line cap applies to the router SECTION only; ready/git/verify
    # sections are data-bound and uncapped (scaffold-7xi.11.40 review).
    assert len(lines) <= 40, "the session-start router section must stay under 40 lines"
    assert "`intake`" in block
    assert "Clarify once" in block


def test_render_includes_router_section_when_given() -> None:
    mod = _context()
    block = mod.router_block((ROOT / "AGENTS.md").read_text(encoding="utf-8"))
    text = mod.render(ready=[], status="", verify="none", services=[], router=block)
    assert "## Request router" in text
    assert "`intake`" in text
