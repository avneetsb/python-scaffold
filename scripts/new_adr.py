"""Record a decision: append the next-numbered ADR section and its index row (scaffold-ogp.6.4.6).

Usage: make adr TITLE="Use a queue"   (or python3 scripts/new_adr.py "Use a queue")

The index row is inserted after the last existing row; the section is appended at the end. Existing
rows and sections are never rewritten, so the log stays append-only. New ADRs start as Proposed;
an owner changes the status to Accepted in review.
"""

from __future__ import annotations

import datetime as dt
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ADR_FILE = ROOT / "docs" / "adr" / "ADR.md"
INDEX_ROW = re.compile(r"^\| (\d{4}) \|", re.M)
HEADING = re.compile(r"^## ADR-(\d{4}) ", re.M)


def next_number(text: str) -> int:
    numbers = [int(n) for n in INDEX_ROW.findall(text)] + [int(n) for n in HEADING.findall(text)]
    return max(numbers, default=0) + 1


def add_adr(text: str, title: str, *, date: str, deciders: str) -> str:
    clean = title.strip()
    if not clean:
        raise ValueError("an ADR needs a title")
    n = next_number(text)
    lines = text.splitlines(keepends=True)
    last_row = max(i for i, line in enumerate(lines) if INDEX_ROW.match(line))
    lines.insert(last_row + 1, f"| {n:04d} | {clean} | Proposed |\n")
    body = "".join(lines).rstrip("\n") + "\n"
    section = (
        f"\n## ADR-{n:04d} — {clean}\n\n"
        f"- **Status:** Proposed\n"
        f"- **Date:** {date}\n"
        f"- **Deciders:** {deciders}\n\n"
        "**Context:** \n\n**Decision:** \n\n**Consequences:** \n"
    )
    return body + section


def main(argv: list[str]) -> int:
    if len(argv) != 1 or not argv[0].strip():
        print('usage: make adr TITLE="..."', file=sys.stderr)
        return 2
    text = ADR_FILE.read_text(encoding="utf-8")
    today = dt.datetime.now(dt.UTC).date().isoformat()
    updated = add_adr(text, argv[0], date=today, deciders="owner")
    ADR_FILE.write_text(updated, encoding="utf-8")
    print(f"recorded ADR-{next_number(text):04d}: {argv[0].strip()}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
