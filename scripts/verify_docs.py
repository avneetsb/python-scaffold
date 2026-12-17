#!/usr/bin/env python3
"""Verify the documentation suite.

Checks, in order:
  1. Every goal-named document exists at its declared path.
  2. The three architecture documents exist.
  3. Internal markdown links across the repo resolve to real files.

Prints a PASS/FAIL summary and exits non-zero on any failure. This is the
reproducible verifier cited by FINAL_REPORT.md (S5) and docs/QUALITY_REVIEW.md.

Run:  python3 scripts/verify_docs.py
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# The 39 goal-named documents, mapped to their repo-relative paths.
NAMED_DOCS: dict[str, str] = {
    "ADR": "docs/adr/ADR.md",
    "SPEC": "docs/SPEC.md",
    "RFC": "docs/rfc/RFC.md",
    "README": "README.md",
    "CONTRIBUTION": "CONTRIBUTING.md",
    "INSTALLATION": "docs/guides/INSTALLATION.md",
    "USAGE": "docs/guides/USAGE.md",
    "API": "docs/API.md",
    "CONFIGURATION": "docs/guides/CONFIGURATION.md",
    "TESTING": "docs/guides/TESTING.md",
    "DEVELOPMENT": "docs/guides/DEVELOPMENT.md",
    "MIGRATION": "docs/guides/MIGRATION.md",
    "TROUBLESHOOTING": "docs/guides/TROUBLESHOOTING.md",
    "OBSERVABILITY": "docs/guides/OBSERVABILITY.md",
    "PERFORMANCE_TUNING": "docs/guides/PERFORMANCE_TUNING.md",
    "AGENT_WORKFLOWS": "docs/guides/AGENT_WORKFLOWS.md",
    "FRONTEND": "docs/guides/FRONTEND.md",
    "STYLE_GUIDE": "docs/guides/STYLE_GUIDE.md",
    "CODING_STANDARDS": "docs/guides/CODING_STANDARDS.md",
    "GLOSSARY": "docs/guides/GLOSSARY.md",
    "CHANGELOG": "CHANGELOG.md",
    "EXTENDING": "docs/guides/EXTENDING.md",
    "ADDING_NEW_FEATURES": "docs/guides/ADDING_NEW_FEATURES.md",
    "SECURITY": "SECURITY.md",
    "ROADMAP": "ROADMAP.md",
    "LICENSE": "LICENSE",
    "REFERENCES": "REFERENCES.md",
    "PR_TEMPLATE": ".github/PULL_REQUEST_TEMPLATE.md",
    "ISSUE_TEMPLATE": ".github/ISSUE_TEMPLATE.md",
    "BEAD_TEMPLATE": "docs/templates/BEAD_TEMPLATE.md",
    "ADR_TEMPLATE": "docs/adr/ADR_TEMPLATE.md",
    "RFC_TEMPLATE": "docs/rfc/RFC_TEMPLATE.md",
    "RELEASE_PROCESS": "docs/guides/RELEASE_PROCESS.md",
    "SECURITY_GUIDE": "docs/guides/SECURITY.md",
    "CI_CD_SETUP": "docs/guides/CI_CD_SETUP.md",
    "GIT_WORKFLOW": "docs/guides/GIT_WORKFLOW.md",
    "SDLC": "docs/guides/SDLC.md",
    "ERROR_HANDLING": "docs/guides/ERROR_HANDLING.md",
    "TUTORIAL_FIRST_SERVICE": "docs/guides/TUTORIAL_FIRST_SERVICE.md",
    "API_DESIGN": "docs/guides/API_DESIGN.md",
}

ARCH_DOCS: list[str] = [
    "docs/architecture/ARCHITECTURE.md",
    "docs/architecture/REPO_STRUCTURE.md",
    "docs/architecture/TECH_STACK.md",
]

# Directories that are not part of the authored documentation suite.
SKIP_DIRS = {
    ".git",
    ".venv",
    "node_modules",
    "dist",
    "storybook-static",
    ".pytest_cache",
    ".pi",
    ".beads",
    ".agents",
    ".claude",  # GitNexus-generated skill files
    "test-results",  # Playwright failure artifacts (gitignored; not authored docs)
}

# Markdown link/image target: [text](target) or ![alt](target).
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")


# Root machine-readable index for LLM agents (llmstxt.org convention);
# its links are resolved here so a stale entry fails the battery.
LLMS_TXT = "llms.txt"


def iter_md_files() -> list[Path]:
    files: list[Path] = []
    for path in sorted(ROOT.rglob("*.md")):
        if any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts):
            continue
        files.append(path)
    return files


def check_named() -> list[str]:
    return [name for name, rel in NAMED_DOCS.items() if not (ROOT / rel).exists()]


def check_arch() -> list[str]:
    return [rel for rel in ARCH_DOCS if not (ROOT / rel).exists()]


def check_links() -> tuple[list[str], int]:
    broken: list[str] = []
    scanned = 0
    for md in iter_md_files():
        scanned += 1
        text = md.read_text(encoding="utf-8", errors="replace")
        for match in LINK_RE.finditer(text):
            target = match.group(1).strip()
            # Drop an optional "title" and surrounding angle brackets.
            target = target.split()[0] if target else ""
            target = target.strip("<>")
            if not target or target.startswith(("http://", "https://", "mailto:", "#")):
                continue
            path_part = target.split("#")[0]
            if not path_part:
                continue
            resolved = (md.parent / path_part).resolve()
            if not resolved.exists():
                broken.append(f"{md.relative_to(ROOT)}: {target}")
    return broken, scanned


def check_llms() -> tuple[list[str], int]:
    """Resolve every relative target linked from the root llms.txt."""
    path = ROOT / LLMS_TXT
    if not path.exists():
        return [f"{LLMS_TXT}: file missing"], 0
    text = path.read_text(encoding="utf-8", errors="replace")
    broken: list[str] = []
    total = 0
    for match in LINK_RE.finditer(text):
        target = match.group(1).strip()
        target = target.split()[0] if target else ""
        target = target.strip("<>")
        if not target or target.startswith(("http://", "https://", "mailto:", "#")):
            continue
        path_part = target.split("#")[0]
        if not path_part:
            continue
        total += 1
        if not (ROOT / path_part).exists():
            broken.append(f"{LLMS_TXT}: {target}")
    return broken, total


SPEC_SECTIONS = (
    "Problem",
    "Users",
    "Outcomes",
    "Non-goals",
    "Acceptance scenarios",
    "NFR budgets",
    "Risks",
    "Open questions with defaults",
)
GIVEN_WHEN_THEN = re.compile(r"\*\*Given\*\*.*\*\*When\*\*.*\*\*Then\*\*", re.DOTALL)


def check_specs(root: Path) -> list[str]:
    """Each spec in docs/specs has every required section, and its acceptance scenarios are
    Given/When/Then. The specs index (README.md) is not a spec and is not checked."""
    problems: list[str] = []
    for path in sorted((root / "docs" / "specs").glob("*.md")):
        if path.name == "README.md":
            continue
        text = path.read_text(encoding="utf-8")
        problems += [
            f"{path.relative_to(root)}: missing section '{section}'"
            for section in SPEC_SECTIONS
            if f"## {section}" not in text
        ]
        if "## Acceptance scenarios" in text and not GIVEN_WHEN_THEN.search(text):
            problems.append(f"{path.relative_to(root)}: acceptance scenarios need Given/When/Then")
    return problems


README = "README.md"


def _resolve_links(md: Path) -> set[Path]:
    """Repo-relative .md targets linked from one document."""
    text = md.read_text(encoding="utf-8", errors="replace")
    targets: set[Path] = set()
    for match in LINK_RE.finditer(text):
        target = match.group(1).strip()
        target = target.split()[0] if target else ""
        target = target.strip("<>")
        if not target or target.startswith(("http://", "https://", "mailto:", "#")):
            continue
        path_part = target.split("#")[0]
        if not path_part.endswith(".md"):
            continue
        resolved = (md.parent / path_part).resolve()
        if resolved.exists():
            targets.add(resolved)
    return targets


def check_reachable() -> list[str]:
    """Every authored document must be reachable from README.md through links.

    A document that no chain of links reaches from README.md is dangling. The
    README links every document directly or through a hierarchy index (for
    example docs/README.md), so a new file with no link fails the battery.
    """
    root_readme = (ROOT / README).resolve()
    graph: dict[Path, set[Path]] = {}
    for md in iter_md_files():
        graph[md.resolve()] = _resolve_links(md)
    reached: set[Path] = {root_readme}
    stack = [root_readme]
    while stack:
        current = stack.pop()
        for nxt in graph.get(current, set()):
            if nxt not in reached:
                reached.add(nxt)
                stack.append(nxt)
    return [
        str(md.relative_to(ROOT))
        for md in iter_md_files()
        if md.resolve() != root_readme and md.resolve() not in reached
    ]


def main() -> int:
    missing_named = check_named()
    missing_arch = check_arch()
    broken, scanned = check_links()
    llms_broken, llms_total = check_llms()
    llms_ok = llms_total - len(llms_broken)
    dangling = check_reachable()
    spec_problems = check_specs(ROOT)

    ok_named = len(NAMED_DOCS) - len(missing_named)
    ok_arch = len(ARCH_DOCS) - len(missing_arch)

    print(f"Named docs:        {ok_named}/{len(NAMED_DOCS)}")
    for name in missing_named:
        print(f"  MISSING named: {name} -> {NAMED_DOCS[name]}")
    print(f"Architecture docs: {ok_arch}/{len(ARCH_DOCS)}")
    for rel in missing_arch:
        print(f"  MISSING arch:  {rel}")
    print(f"Markdown files scanned: {scanned}")
    print(f"Broken internal links:  {len(broken)}")
    for item in broken:
        print(f"  BROKEN: {item}")

    print(f"llms.txt links:      {llms_ok}/{llms_total}")
    for item in llms_broken:
        print(f"  BROKEN llms:   {item}")
    print(f"Dangling documents (not reachable from {README}): {len(dangling)}")
    print(f"Spec section problems: {len(spec_problems)}")
    for item in spec_problems:
        print(f"  SPEC: {item}")
    for item in dangling:
        print(f"  DANGLING: {item}")
    passed = (
        not missing_named
        and not missing_arch
        and not broken
        and not llms_broken
        and not dangling
        and not spec_problems
    )
    print(f"RESULT: {'PASS' if passed else 'FAIL'}")
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
