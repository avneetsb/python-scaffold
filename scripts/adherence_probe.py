"""Execution-proof parser for the adherence eval (scaffold-bk6).

Prints ``open=<yes|no> exec=<yes|no>`` for one pi session jsonl: whether the
session read the routed ``SKILL.md`` (a ``read`` toolCall whose arguments.path
contains the skill path) and whether it executed a command containing the gate
token (a ``bash`` toolCall whose arguments.command contains the token).
Print-mode stdout cannot show either signal; the session jsonl can, which is
what separates "quoted the gate" from "ran the gate".
"""

from __future__ import annotations

import json
import sys
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 4:
        print("usage: adherence_probe.py <session.jsonl> <skill> <gate>", file=sys.stderr)
        return 2
    jsonl, skill, gate = sys.argv[1], sys.argv[2], sys.argv[3]
    opened = False
    executed = False
    for line in Path(jsonl).read_text(encoding="utf-8").splitlines():
        try:
            entry = json.loads(line)
        except json.JSONDecodeError:
            continue
        if entry.get("type") != "message":
            continue
        msg = entry.get("message", {})
        if msg.get("role") != "assistant":
            continue
        for part in msg.get("content", []):
            if not isinstance(part, dict) or part.get("type") != "toolCall":
                continue
            args = part.get("arguments") or {}
            if part.get("name") == "read" and f".agents/skills/{skill}/SKILL.md" in str(
                args.get("path", "")
            ):
                opened = True
            if part.get("name") == "bash" and gate in str(args.get("command", "")):
                executed = True
    print(f"open={'yes' if opened else 'no'} exec={'yes' if executed else 'no'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
