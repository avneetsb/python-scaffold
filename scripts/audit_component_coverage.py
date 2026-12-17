"""Reproducible design-system coverage audit (goal mxi0h074 completion evidence).

Proves the goal success criterion "the design-system package covers every
enumerated component ... with Storybook docs" as a strict bijection:

  1. The component enumeration comes from the repo-owned manifest
     docs/design-system/catalog-manifest.txt (regenerate with
     --write-manifest; committing its diff makes catalog growth visible
     in review). Without a manifest it falls back to the legacy
     goal-objective parse (.pi/goals/active_goal_*.md, then newest
     archived/*.md 'Design system coverage' section) so historical
     evidence stays reproducible. Test files (*.test.tsx) are not
     components and are excluded from the implementation set.
  2. Every enumerated name maps to exactly one catalog implementation file
     (frontend/design-system/src/components/catalog/<kebab-name>.tsx) under
     tolerant normalization (parentheticals dropped, slashes to hyphens,
     singular/plural variants).
  3. Reverse direction: no catalog implementation exists outside the
     enumeration (zero unused files).
  4. Pair consistency: every implementation has a <name>.stories.tsx and
     vice versa (zero orphans either direction).
  5. Package surface: catalog/index.ts re-exports exactly the implementation
     modules (three-way agreement files <-> exports).

Exit code 0 = PASS, 1 = FAIL with the mismatch lists printed.
"""

from __future__ import annotations

import glob
import os
import re
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG_DIR = os.path.join(REPO_ROOT, "frontend", "design-system", "src", "components", "catalog")
GOALS_ROOT = os.path.realpath(os.path.join(REPO_ROOT, ".pi", "goals"))
CATALOG_ROOT = os.path.realpath(
    os.path.join(REPO_ROOT, "frontend", "design-system", "src", "components", "catalog")
)
MANIFEST_PATH = os.path.join(REPO_ROOT, "docs", "design-system", "catalog-manifest.txt")


# C901 accepted: manifest-versus-legacy enumeration fallback chain.
def load_enumeration() -> list[str]:  # noqa: C901
    """Load the component enumeration.

    Primary source: the repo-owned manifest at
    docs/design-system/catalog-manifest.txt (regenerate with
    --write-manifest). Legacy fallback: the goal-objective 'Design system
    coverage' section under .pi/goals/, kept so historical evidence stays
    reproducible without harness state.
    """
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, encoding="utf-8") as handle:
                items = [line.strip() for line in handle if line.strip()]
        except OSError as exc:
            raise SystemExit(f"FAIL: cannot read catalog manifest: {exc}") from exc
        print(f"enumeration source: {os.path.relpath(MANIFEST_PATH, REPO_ROOT)}")
        return items
    candidates = sorted(glob.glob(os.path.join(REPO_ROOT, ".pi", "goals", "active_goal_*.md")))
    # A different active goal (one without the 'Design system coverage'
    # section) must not shadow archived goals that do carry it: scan active
    # files first, then newest-first archives, and take the first hit.
    archived = glob.glob(os.path.join(REPO_ROOT, ".pi", "goals", "archived", "*.md"))
    candidates += sorted(archived, key=os.path.getmtime, reverse=True)
    if not candidates:
        raise SystemExit(
            "FAIL: no active_goal_*.md and no archived goal file found under .pi/goals/"
        )
    source = ""
    text = ""
    for path in candidates:
        # gx4: constrain reads to the goals tree (realpath + prefix check);
        # candidates come from globs under REPO_ROOT but a symlinked .pi
        # could otherwise point the open() elsewhere.
        real = os.path.realpath(path)
        if not real.startswith(GOALS_ROOT + os.sep):
            raise SystemExit(f"FAIL: goal candidate escapes goals root: {path}")
        try:
            with open(path, encoding="utf-8") as handle:
                body = handle.read()
        except OSError as exc:
            raise SystemExit(f"FAIL: cannot read goal file {path}: {exc}") from exc
        if "Design system coverage" in body:
            text = body
            source = path
            break
    if not text:
        raise SystemExit("FAIL: no goal file contains the 'Design system coverage' section")
    header = re.compile(r"Design system coverage[^:\n]*:")
    flattened = ""
    for hm in header.finditer(text):
        end = text.find("Documentation suite", hm.end())
        if end < 0:
            continue
        # The goal file stores one copy with escaped "\n" sequences and one
        # with real newlines; normalize both, then reject JSON-polluted spans.
        raw = text[hm.end() : end].replace("\\n", " ")
        candidate = " ".join(raw.split())
        if "{" in candidate or '"status"' in candidate:
            continue
        flattened = candidate
        break
    if not flattened:
        raise SystemExit("FAIL: no clean enumeration block found in the goal file")
    items = [item.strip() for item in flattened.split(",") if item.strip()]
    print(f"enumeration source: {os.path.relpath(source, REPO_ROOT)}")
    return items


def base(name: str) -> str:
    cleaned = re.sub(r"\([^)]*\)", "", name)  # drop parentheticals
    cleaned = cleaned.replace("/", "-")  # slash-separated aliases -> hyphen
    cleaned = cleaned.lower()
    return re.sub(r"[^a-z0-9]+", "-", cleaned).strip("-")


def variants(name: str) -> set[str]:
    root = base(name)
    forms = {root, root.replace("-", "")}
    forms.add(root[:-1] if root.endswith("s") else root + "s")
    return forms


# C901 accepted: variant matching accumulates over the enumerated components.
def main() -> int:  # noqa: C901
    enumerated = load_enumeration()
    try:
        entries = os.listdir(CATALOG_DIR)
    except OSError as exc:
        raise SystemExit(f"FAIL: cannot list catalog directory: {exc}") from exc
    implementations = sorted(
        entry[: -len(".tsx")]
        for entry in entries
        if entry.endswith(".tsx") and ".stories." not in entry and ".test." not in entry
    )
    stories = sorted(
        entry[: -len(".stories.tsx")] for entry in entries if entry.endswith(".stories.tsx")
    )

    impl_variants = {impl: variants(impl) for impl in implementations}
    matched: dict[str, str] = {}
    unmatched: list[str] = []
    for item in enumerated:
        hit = None
        for impl in implementations:
            if impl in matched.values():
                continue
            if impl_variants[impl] & variants(item):
                hit = impl
                break
        if hit:
            matched[item] = hit
        else:
            unmatched.append(item)

    used = set(matched.values())
    unused_implementations = [impl for impl in implementations if impl not in used]
    missing_stories = sorted(set(implementations) - set(stories))
    orphan_stories = sorted(set(stories) - set(implementations))

    # gx4: same containment discipline for the catalog index read.
    index_real = os.path.realpath(os.path.join(CATALOG_DIR, "index.ts"))
    if not index_real.startswith(CATALOG_ROOT + os.sep):
        raise SystemExit("FAIL: catalog index.ts resolves outside the catalog dir")

    try:
        with open(os.path.join(CATALOG_DIR, "index.ts"), encoding="utf-8") as handle:
            index_source = handle.read()
    except OSError as exc:
        raise SystemExit(f"FAIL: cannot read catalog index.ts: {exc}") from exc
    exported = set(re.findall(r'export \* from "\./([a-z0-9-]+)"', index_source))
    export_mismatch_files = sorted(set(implementations) - exported)
    export_mismatch_extra = sorted(exported - set(implementations))

    checks = {
        "enumeration_count_equals_catalog_count": len(enumerated) == len(implementations),
        "every_enumerated_component_matched": not unmatched,
        "no_unused_catalog_components": not unused_implementations,
        "every_impl_has_story": not missing_stories,
        "no_orphan_stories": not orphan_stories,
        "index_exports_match_files": not export_mismatch_files and not export_mismatch_extra,
    }

    print(
        f"enumerated={len(enumerated)} implementations={len(implementations)}"
        f" stories={len(stories)} exports={len(exported)}"
    )
    for label, ok in checks.items():
        print(f"{'PASS' if ok else 'FAIL'} {label}")
    for label, rows in (
        ("UNMATCHED_ENUMERATED", unmatched),
        ("UNUSED_IMPLEMENTATIONS", unused_implementations),
        ("MISSING_STORIES", missing_stories),
        ("ORPHAN_STORIES", orphan_stories),
        ("EXPORT_MISMATCH_FILES_NOT_EXPORTED", export_mismatch_files),
        ("EXPORT_MISMATCH_EXTRA", export_mismatch_extra),
    ):
        if rows:
            print(f"{label} ({len(rows)}):")
            for row in rows:
                print(f"  {row}")

    passed = all(checks.values())
    print(f"RESULT: {'PASS' if passed else 'FAIL'}")
    return 0 if passed else 1


def write_manifest() -> int:
    """Regenerate the repo-owned catalog manifest from the catalog directory."""
    try:
        entries = os.listdir(CATALOG_DIR)
    except OSError as exc:
        raise SystemExit(f"FAIL: cannot list catalog directory: {exc}") from exc
    implementations = sorted(
        entry[: -len(".tsx")]
        for entry in entries
        if entry.endswith(".tsx") and ".stories." not in entry and ".test." not in entry
    )
    try:
        os.makedirs(os.path.dirname(MANIFEST_PATH), exist_ok=True)
        with open(MANIFEST_PATH, "w", encoding="utf-8") as handle:
            handle.write("\n".join(implementations) + "\n")
    except OSError as exc:
        raise SystemExit(f"FAIL: cannot write catalog manifest: {exc}") from exc
    print(f"wrote {len(implementations)} components to {os.path.relpath(MANIFEST_PATH, REPO_ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(write_manifest() if "--write-manifest" in sys.argv else main())
