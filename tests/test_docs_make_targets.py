"""Every `make <target>` quoted in the docs names a real Makefile target (scaffold-ogp.10.2.2).

Only backticked commands are checked (`make check`), so prose such as "make sure" is ignored.
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RULE = re.compile(r"^([A-Za-z0-9_][A-Za-z0-9_.-]*)\s*:(?!=)", re.M)
QUOTED = re.compile(r"`make\s+([a-z][a-z0-9-]*)(?:\s[^`]*)?`")


def _targets() -> set[str]:
    text = (ROOT / "Makefile").read_text(encoding="utf-8")
    return set(RULE.findall(text))


def _quoted_targets() -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    docs = [*ROOT.glob("*.md"), *(ROOT / "docs").rglob("*.md")]
    for path in docs:
        for target in QUOTED.findall(path.read_text(encoding="utf-8", errors="replace")):
            found.setdefault(target, []).append(path.relative_to(ROOT).as_posix())
    return found


def test_docs_make_targets_quoted_commands_exist() -> None:
    known = _targets()
    dead = {t: where for t, where in _quoted_targets().items() if t not in known}
    assert not dead, f"docs quote make targets that do not exist: {dead}"
