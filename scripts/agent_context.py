"""Compact session-start context for agent tools (scaffold-ogp.6.4.5).

Prints ready beads, git status, the last verify-battery result, the service list and a compact
request router with the clarify-once rule, so an agent
session starts oriented. Wired into .codex/hooks.json, .cursor/hooks.json, and .claude/settings.json
next to the beads hooks, which are left unchanged.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BATTERY_DIR = Path.home() / ".agents" / "verification" / "battery"


ROUTER_START = "<!-- BEGIN AGENT ROUTER"
ROUTER_END = "<!-- END AGENT ROUTER"
CLARIFY_RULE = (
    "Clarify once with recommended defaults; with no human present, proceed with the "
    "defaults and record them in the bead."
)


def router_block(agents_text: str) -> str:
    """Compact request-router lines from the generated AGENTS.md table.

    One line per skill plus the clarify-once rule; the session-start budget keeps
    the whole section under 40 lines (scaffold-7xi.11.25). This session-start
    budget is distinct from the AGENTS.md hand-written budget pinned by
    tests/test_agent_instructions.py::MAX_HANDWRITTEN_AGENTS_LINES.
    """
    start = agents_text.find(ROUTER_START)
    end = agents_text.find(ROUTER_END)
    if start == -1 or end == -1:
        return ""
    region = agents_text[start:end].splitlines()
    lines = [CLARIFY_RULE]
    for ln in region:
        if not ln.startswith("|") or "Request class" in ln or "---" in ln:
            continue
        cells = [cell.strip() for cell in ln.strip("|").split("|")]
        if len(cells) >= 4:
            lines.append(f"- {cells[2]} — {cells[0]}")
    return "\n".join(lines)


def render(
    ready: list[str], status: str, verify: str, services: list[str], router: str = ""
) -> str:
    lines = ["## Ready beads"]
    lines += [f"- {item}" for item in ready] or ["- none"]
    lines += ["", "## Git status", status.rstrip() or "clean"]
    lines += ["", "## Last verify", verify or "none recorded"]
    lines += ["", "## Services"]
    lines += [f"- {name}" for name in services] or ["- none"]
    if router:
        lines += ["", "## Request router", router]
    return "\n".join(lines) + "\n"


def _run(argv: list[str]) -> str:
    # Fixed argv for read-only status queries; each binary is resolved by shutil.which.
    binary = shutil.which(argv[0])
    if binary is None:
        return ""
    result = subprocess.run(  # noqa: S603
        [binary, *argv[1:]], cwd=ROOT, capture_output=True, text=True, check=False
    )
    return result.stdout


def _last_verify() -> str:
    if not BATTERY_DIR.is_dir():
        return "none recorded"
    runs = sorted(p for p in BATTERY_DIR.iterdir() if p.is_dir())
    if not runs:
        return "none recorded"
    summary = runs[-1] / "summary.txt"
    if not summary.exists():
        return f"{runs[-1].name}: no summary"
    return f"{runs[-1].name}: " + summary.read_text(encoding="utf-8").strip().splitlines()[-1]


def main() -> int:
    ready_text = _run(["bd", "ready", "--limit", "8"])
    ready = [ln.strip() for ln in ready_text.splitlines() if ln.strip().startswith("\u25cb")]
    services = sorted(
        p.name for p in (ROOT / "services").iterdir() if (p / "pyproject.toml").exists()
    )
    print(
        render(
            ready=ready,
            status=_run(["git", "status", "--short"]),
            verify=_last_verify(),
            services=services,
            router=router_block((ROOT / "AGENTS.md").read_text(encoding="utf-8")),
        ),
        end="",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
