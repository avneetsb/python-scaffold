"""Run a spec's acceptance scenarios and print pass/fail per scenario (scaffold-ogp.6.3.4).

Scenarios are the Given/When/Then bullets under "## Acceptance scenarios" in docs/specs/<slug>.md.
Tests that verify a scenario carry the markers ``acceptance`` and ``spec_<slug>``; this runner
selects them with ``-m "acceptance and spec_<slug>"`` and reports each result from JUnit XML.
Usage: ``make accept SPEC=<slug>`` (or ``python3 scripts/accept_runner.py <slug>``).
"""

from __future__ import annotations

import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SLUG = re.compile(r"[a-z0-9][a-z0-9-]*")
BULLET = re.compile(r"^- \*\*Given\*\*(.*)$")


def valid_slug(slug: str) -> bool:
    return SLUG.fullmatch(slug) is not None


def marker_expression(slug: str) -> str:
    return f"acceptance and spec_{slug}"


def spec_scenarios(text: str) -> list[str]:
    """The scenarios under '## Acceptance scenarios', as plain sentences, in document order."""
    scenarios: list[str] = []
    in_section = False
    for line in text.splitlines():
        if line.startswith("## "):
            in_section = line.strip() == "## Acceptance scenarios"
            continue
        match = BULLET.match(line)
        if in_section and match:
            body = line[2:].replace("**", "").strip()
            scenarios.append(body)
    return scenarios


def parse_junit(xml_text: str) -> list[tuple[str, str]]:
    """(test id, PASS|FAIL|SKIP) for each testcase in a JUnit XML report."""
    rows: list[tuple[str, str]] = []
    # The input is the JUnit report pytest wrote for this run, never external data.
    for case in ET.fromstring(xml_text).iter("testcase"):  # noqa: S314
        name = f"{case.get('classname', '')}::{case.get('name', '')}"
        if case.find("failure") is not None or case.find("error") is not None:
            outcome = "FAIL"
        elif case.find("skipped") is not None:
            outcome = "SKIP"
        else:
            outcome = "PASS"
        rows.append((name, outcome))
    return rows


def render_table(rows: list[tuple[str, str]]) -> str:
    width = max((len(outcome) for _, outcome in rows), default=7)
    lines = [f"{'outcome':<{width}}  scenario", f"{'-' * width}  --------"]
    lines += [f"{outcome:<{width}}  {name}" for name, outcome in rows]
    return "\n".join(lines)


def main(argv: list[str]) -> int:
    if len(argv) != 1 or not valid_slug(argv[0]):
        print(
            "usage: make accept SPEC=<slug>  (slug: lowercase letters, digits, hyphens)",
            file=sys.stderr,
        )
        return 2
    slug = argv[0]
    spec = ROOT / "docs" / "specs" / f"{slug}.md"
    if not spec.exists():
        print(f"no spec at {spec.relative_to(ROOT)}", file=sys.stderr)
        return 2
    scenarios = spec_scenarios(spec.read_text(encoding="utf-8"))
    if not scenarios:
        print(f"{spec.relative_to(ROOT)} has no acceptance scenarios", file=sys.stderr)
        return 1
    with tempfile.TemporaryDirectory() as tmp:
        report = Path(tmp) / "junit.xml"
        uv = shutil.which("uv")
        if uv is None:
            print("uv is required to run acceptance tests", file=sys.stderr)
            return 1
        # Fixed argv built from a validated slug; no shell, no untrusted input.
        proc = subprocess.run(  # noqa: S603
            [
                uv, "run", "pytest", "-m", marker_expression(slug),
                "-W", "ignore::pytest.PytestUnknownMarkWarning",
                f"--junitxml={report}", "-q",
            ],
            cwd=ROOT, capture_output=True, text=True, check=False,
        )  # fmt: skip
        if not report.exists():
            print(proc.stdout + proc.stderr, file=sys.stderr)
            return proc.returncode or 1
        rows = parse_junit(report.read_text(encoding="utf-8"))
    if not rows:
        print(
            f"no tests bound to spec '{slug}' (markers: {marker_expression(slug)})", file=sys.stderr
        )
        return 1
    print(f"Acceptance scenarios for {slug}: {len(scenarios)} declared, {len(rows)} bound")
    print(render_table(rows))
    return 0 if all(outcome != "FAIL" for _, outcome in rows) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
