#!/usr/bin/env python3
"""Beads spec for plan/2026-12-12_design-system-finance-uplift.md.

Usage:
  python3 plan/2026-12-12_design-system-finance-beads-spec.py --check    # validate spec only (no bd writes)
  python3 plan/2026-12-12_design-system-finance-beads-spec.py --create   # create the tree, then repair
  python3 plan/2026-12-12_design-system-finance-beads-spec.py --repair   # rewrite every bead's fields

Tree: ROOT epic -> phase epics -> family epics -> leaf beads.
Every bead description carries the template fields that scripts/bead_lint.py checks:
Objective, Description, Definition of Done (a command), Context, Dependencies, Predecessors,
Impediments, Status, Activity Log, Decisions. Epics and spikes and decisions also carry their
template sections. --check applies bead_lint's own rules to every rendered description.
"""

from __future__ import annotations

import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DS = "frontend/design-system"
COMPONENTS = ROOT_DIR / DS / "scripts" / "components.json"
IDS_JSON = ROOT_DIR / "plan" / "2026-12-12_design-system-finance-ids.json"
PLAN = "plan/2026-12-12_design-system-finance-uplift.md"
LABEL = "design-system-uplift"
DATE = "2026-12-12"

# Tranche-7 set (ADR-0015 nine). Ids are components.json numbers (scaffold-xjx.5.N).
REMOVED_IDS = {16, 17, 18, 41, 44, 45, 173, 174, 215}
# Hand-written catalog modules that are not in components.json.
COMPOSED = ["chart-panels", "control-groups"]

NODES: list[dict] = []
KEYS: set[str] = set()
PLACEHOLDER = re.compile(r"\{(kb|slug|name|DS|PLAN)\}")

ACCEPTANCE = {
    "epic": "All child beads closed; the epic's Success Criteria hold and each child's quoted verify output is in its close comment.",
    "decision": "The owner's answer is recorded in this bead's notes and reflected in ADR-0016; the bead is closed with the chosen option.",
    "spike": "The Verify command in the description exits 0 and its output is quoted in the close comment (A1).",
    "task": "The Verify command in the description exits 0 and its output is quoted in the close comment (A1).",
    "feature": "The Verify command in the description exits 0 and its output is quoted in the close comment (A1).",
}


def load_json(path: Path):
    """Read a JSON file; exit with a clear message instead of a traceback."""
    try:
        return json.loads(path.read_text())
    except (OSError, json.JSONDecodeError) as exc:
        sys.exit(f"cannot read {path}: {exc}")


def N(key, title, typ, prio, parent, deps, desc, labels=""):
    assert key not in KEYS, f"duplicate key {key}"
    for d in deps:
        assert d in KEYS, f"{key} depends on undefined key {d}"
    if parent is not None:
        assert parent in KEYS, f"{key} has undefined parent {parent}"
    KEYS.add(key)
    NODES.append(
        dict(
            key=key,
            title=title,
            type=typ,
            prio=prio,
            parent=parent,
            deps=list(deps),
            desc=desc,
            labels=labels,
        )
    )


def kebab(name: str) -> str:
    """Same slug rule as scripts/generate-components.mjs toKebab."""
    s = re.sub(r"\([^)]*\)", " ", name).strip().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def verify_cmd(kb: str) -> str:
    return (
        f"cd {DS} && npx vitest run src/components/presets/{kb}.test.tsx "
        f"&& cd ../.. && python3 scripts/gen_showcase_manifest.py --check"
    )


# ---------------------------------------------------------------- root and phases
N(
    "ROOT",
    "Design-system uplift and financial product modules (2026-12-12)",
    "epic",
    "P1",
    None,
    [],
    f"Objective: meet R1-R11 in {PLAN}. Done when P6 acceptance trace is green and every bead "
    "has its quoted verify output in its close comment (A1).",
    LABEL,
)

PHASES = {
    "P0": (
        "P0 governance, decisions and research",
        "Decisions D1-D10 recorded; research record exists for every kernel and finance domain.",
    ),
    "P1": (
        "P1 foundation kernels and finance foundations",
        "Kernels D3 and finance foundations (plan section 6) pass their tests.",
    ),
    "P2": (
        "P2 remove tranche-7 third-party components",
        "The nine ADR-0015 components are gone from catalog, generator, manifest and docs.",
    ),
    "P3": (
        "P3 refine retained catalog components",
        "Every retained component has a research record, refinement, tests and light/dark stories.",
    ),
    "P4": (
        "P4 financial product modules",
        "Every module in plan section 6 exists as a catalog component with exact-output tests.",
    ),
    "P5": (
        "P5 cross-cutting verification",
        "Three-engine, theme, responsive and perf gates pass with quoted output.",
    ),
    "P6": (
        "P6 acceptance trace",
        "Every R-number maps to closed beads with verify output.",
    ),
}
for pk, (title, dod_text) in PHASES.items():
    N(pk, title, "epic", "P1", "ROOT", [], f"Phase {pk}. DoD: {dod_text}", LABEL)

# ---------------------------------------------------------------- P0: governance
N(
    "g-adr",
    "ADR-0016: accept the design-system uplift architecture (D1-D10) and supersede scaffold-85f.7 scope",
    "decision",
    "P1",
    "P0",
    [],
    f"Record the decisions in {PLAN} section 4 as ADR-0016 in docs/adr/ADR.md via `make adr TITLE=...`. "
    "State that ADR-0016 supersedes the scope of scaffold-85f.7 and that ADR-0014/0015 status claims are superseded. "
    "Do not edit ADR-0014 body (ADR process). Verify: `make docs-check` passes; grep -c 'ADR-0016' docs/adr/ADR.md >= 1.",
    LABEL,
)
N(
    "g-owner-d1",
    "Owner decision D1-open: accept Playwright as dev-only cross-engine test tool",
    "decision",
    "P1",
    "P0",
    [],
    "Decision needed from owner. Options: (a) accept @playwright/test in design-system devDependencies, dev only; "
    "(b) no browser engine tests, manual cross-browser check only. Recommended: (a), already in ui-app devDependencies. "
    "Irreversible? No. Record the answer in this bead's notes and in ADR-0016. "
    "Verify: grep -c 'D1' docs/adr/ADR.md >= 1 once the answer is recorded.",
    LABEL,
)
N(
    "g-owner-d7",
    "Owner decision D7-open: confirm removal of markdown-editors and drag-and-drop-dropzones beyond the brief's seven",
    "decision",
    "P1",
    "P0",
    [],
    "Decision needed from owner. The brief names seven (code editors, rich text, PDF viewers, maps x2, signature pads, uploaders). "
    "ADR-0015 adds markdown-editors and drag-and-drop-dropzones as third-party-dependent. Recommended: remove all nine. "
    "Record the answer in notes and ADR-0016. Verify: grep -c 'D7' docs/adr/ADR.md >= 1 once the answer is recorded.",
    LABEL,
)

RESEARCH_ENGINE = [
    (
        "rs-canvas",
        "Research: canvas vs SVG chart rendering, two-layer scene/pointer architecture, frame budget",
        "Gather: ApexCharts Strata hybrid (quoted in plan section 3), TradeCanvas two-canvas pipeline, d3fc/react-stockcharts canvas notes. Decide body renderer, pointer layer, windowing, 100k-point budget.",
    ),
    (
        "rs-virtual",
        "Research: virtualized list and table kernels (fixed and variable row heights, sticky headers)",
        "Gather APG grid/table keyboard rules, scroll-anchoring behaviour in Chrome, Safari, Firefox. Decide windowing strategy and a11y row/col counts.",
    ),
    (
        "rs-overlay",
        "Research: native dialog, popover, inert and focus management, placement fallback",
        "Gather W3C APG dialog-modal (quoted), caniuse popover support (quoted in plan section 3), anchor positioning status. Decide overlay base and placement fallback.",
    ),
    (
        "rs-listbox",
        "Research: listbox, combobox, menu, tabs and roving focus (APG keyboard contracts)",
        "Gather APG combobox, listbox, menu-button, tabs patterns (quoted in plan section 3). Record keyboard table per pattern. Decide one shared roving/listbox kernel.",
    ),
    (
        "rs-theme",
        "Research: light/dark token architecture, prefers-color-scheme, contrast ratios",
        "Gather COLOR_GUIDELINES rules and WCAG 2.x contrast numbers from a primary source. Decide token flips and contrast test.",
    ),
    (
        "rs-responsive",
        "Research: container queries, breakpoints per component, fallbacks",
        "Gather nowyoucanuse Baseline grid entry for container style queries (quoted in plan section 3) and caniuse container-query support. Decide breakpoints and fallback.",
    ),
    (
        "rs-streaming",
        "Research: live value updates, flash without layout shift, frame coalescing",
        "Gather requestAnimationFrame batching guidance and a trading-terminal UI convention source. Decide update model (coalesce to one frame).",
    ),
    (
        "rs-browser",
        "Research: Chrome, Safari, Firefox feature matrix for every feature the kernels use",
        "Gather caniuse rows for each feature used (popover, dialog, anchor positioning, container queries, color-mix, :has). Record a support table with fallback per feature (D6).",
    ),
    (
        "rs-a11y-testing",
        "Research: accessibility test strategy without third-party runtime (dev-tool choice open)",
        "Gather APG keyboard test expectations; decide own jsdom keyboard tests vs approved dev tool (depends on owner decision in g-owner-d1 scope).",
    ),
]
for key, title, desc in RESEARCH_ENGINE:
    N(
        key,
        title,
        "spike",
        "P1",
        "P0",
        [],
        f"{desc} Deliverable: {DS}/docs/research/{key[3:]}.md. DoD: >=3 sources with URL and quote, >=3 comparable systems "
        "surveyed (learned, not used), decision and reason. Verify: "
        f"test $(grep -c 'https://' {DS}/docs/research/{key[3:]}.md) -ge 3",
        LABEL,
    )

RESEARCH_FIN = [
    (
        "rs-fin-numerics",
        "Research: money, decimal, tick and lot conventions; Intl formatting of currency, percent, bps",
    ),
    (
        "rs-fin-feed",
        "Research: streaming market-data feed contract (sequence gaps, reconnect, backpressure)",
    ),
    (
        "rs-fin-live",
        "Research: live trading UI conventions (price ladder, order ticket, blotter, positions, risk)",
    ),
    (
        "rs-fin-pnl",
        "Research: FIFO vs average-cost P&L; metrics definitions (expectancy, profit factor, Sharpe, Sortino, max drawdown, MAE/MFE)",
    ),
    (
        "rs-fin-analytics",
        "Research: trade analytics visual conventions (equity, drawdown, distribution, heatmap by hour and weekday)",
    ),
    (
        "rs-fin-tradebook",
        "Research: tradebook management (filters, saved views, bulk tags, paste import, export)",
    ),
    (
        "rs-fin-ledger",
        "Research: double-entry ledger UI (chart of accounts, balance check, running balance, trial balance)",
    ),
    (
        "rs-fin-charting",
        "Research: live candlestick/OHLC charting, indicators (SMA, EMA, Bollinger, VWAP, RSI, MACD), crosshair",
    ),
    (
        "rs-fin-backtest",
        "Research: backtest result presentation (run summary, equity vs benchmark, sweep, walk-forward, replay)",
    ),
    (
        "rs-fin-compare",
        "Research: point-in-time comparison (as-of semantics, rebasing, snapshot diff, correlation, spread)",
    ),
    (
        "rs-fin-journal",
        "Research: trading journal UX (entry, review, checklist, emotion and setup tags)",
    ),
]
for key, title in RESEARCH_FIN:
    slug = key[3:]
    N(
        key,
        title,
        "spike",
        "P1",
        "P0",
        [],
        "Gather >=3 sources with URL and quote on the domain; compare >=3 products (learned, not used). "
        f"Deliverable: {DS}/docs/research/finance/{slug}.md with the rules the module tests will check. Verify: "
        f"test $(grep -c 'https://' {DS}/docs/research/finance/{slug}.md) -ge 3",
        LABEL,
    )

# ---------------------------------------------------------------- P1: foundation kernels
KERNELS = [
    # key, title, file, deps
    (
        "k-theme",
        "Theme kernel: one token set, light default, [data-theme=dark], prefers-color-scheme, contrast test",
        "kernels/theme.ts",
        ["rs-theme"],
    ),
    (
        "k-responsive",
        "Responsive kernel: container-query breakpoints sm/md/lg and viewport fallback",
        "kernels/responsive.ts",
        ["rs-responsive"],
    ),
    (
        "k-overlay",
        "Overlay kernel: native dialog and popover, inert background, focus trap, focus return",
        "kernels/overlay.tsx",
        ["rs-overlay", "rs-browser"],
    ),
    (
        "k-placement",
        "Placement kernel: anchor-positioning progressive enhancement with JS placement fallback",
        "kernels/placement.ts",
        ["rs-overlay", "rs-browser"],
    ),
    (
        "k-listbox",
        "Listbox and combobox kernel (APG keyboard, aria-activedescendant)",
        "kernels/listbox.tsx",
        ["rs-listbox"],
    ),
    (
        "k-roving",
        "Roving-focus kernel for menus, tabs, radio groups and toolbars",
        "kernels/roving.tsx",
        ["rs-listbox"],
    ),
    (
        "k-virtual",
        "Virtualized list and table kernel (windowing, fixed and variable rows, grid roles)",
        "kernels/virtual.tsx",
        ["rs-virtual"],
    ),
    (
        "k-form",
        "Form field kernel: label, description, error, aria-describedby, validation states",
        "kernels/form-field.tsx",
        ["k-theme"],
    ),
    (
        "k-date",
        "Date grid kernel (APG date picker keyboard, locale-aware via Intl)",
        "kernels/date-grid.tsx",
        ["rs-listbox", "k-theme"],
    ),
    (
        "k-color",
        "Color kernel: token-based contrast check, swatch and picker primitives",
        "kernels/color.ts",
        ["k-theme"],
    ),
    (
        "k-chart",
        "Chart engine: canvas series body, pointer overlay canvas, SVG axes and labels, hit testing, data-table alternative",
        "kernels/charts.tsx",
        ["rs-canvas", "k-virtual"],
    ),
    (
        "k-streaming",
        "Streaming value kernel: flash on change without layout shift, one-frame coalescing",
        "kernels/streaming.ts",
        ["rs-streaming"],
    ),
    (
        "k-format",
        "Number formatting kernel: Intl currency, percent, bps, tick-aligned prices (no float totals)",
        "kernels/format.ts",
        ["rs-fin-numerics"],
    ),
    (
        "k-time",
        "Time and session kernel: timezone-aware labels, exchange session windows, Intl dates",
        "kernels/time.ts",
        ["rs-fin-numerics"],
    ),
    (
        "k-perf",
        "Perf harness: 100k-point chart bench and frame budget gate (node + browser)",
        "scripts/bench-chart.mjs",
        ["k-chart"],
    ),
    (
        "k-xbrowser",
        "Cross-engine test config: Playwright projects chromium, firefox, webkit (dev only)",
        "playwright.config.ts",
        ["rs-browser", "g-owner-d1"],
    ),
    (
        "k-a11y",
        "Keyboard and ARIA test helpers per APG pattern (no third-party runtime)",
        "kernels/a11y-test.tsx",
        ["rs-a11y-testing"],
    ),
]
KERNEL_KEYS = {k[0] for k in KERNELS}
for key, title, path, deps in KERNELS:
    N(
        key,
        title,
        "feature",
        "P1",
        "P1",
        deps,
        f"Build {DS}/src/components/{path}. Export a documented API (docstring). Tests next to it. "
        "DoD: keyboard and ARIA behaviour tested; no runtime dependency added; tokens only; "
        "decision recorded in the research bead. Verify: "
        f"cd {DS} && npx vitest run src/components/ && npx tsc --noEmit",
        LABEL,
    )

FIN_FOUNDATIONS = [
    (
        "f-money",
        "Money and decimal arithmetic: integer minor units, exact sums, rounding rules",
        ["rs-fin-numerics"],
        "finance/money.ts",
    ),
    (
        "f-instrument",
        "Instrument model: symbol, currency, tick size, lot size, session calendar",
        ["rs-fin-numerics", "k-time"],
        "finance/instrument.ts",
    ),
    (
        "f-bars",
        "OHLCV bar model and timeframe aggregation (1m to 1d), gap handling",
        ["rs-fin-charting"],
        "finance/bars.ts",
    ),
    (
        "f-feed",
        "Streaming feed adapter contract: sequence numbers, gap detection, reconnect backoff, coalescing",
        ["rs-fin-feed", "k-streaming"],
        "finance/feed.ts",
    ),
    (
        "f-orders",
        "Order state machine: new, accepted, partially filled, filled, cancelled, rejected; illegal transitions refused",
        ["rs-fin-live"],
        "finance/orders.ts",
    ),
    (
        "f-pnl",
        "P&L engine: FIFO and average-cost lots, realized and unrealized P&L",
        ["rs-fin-pnl", "f-money"],
        "finance/pnl.ts",
    ),
    (
        "f-metrics",
        "Metrics library: win rate, expectancy, profit factor, Sharpe, Sortino, max drawdown, MAE/MFE",
        ["rs-fin-pnl", "f-money"],
        "finance/metrics.ts",
    ),
    (
        "f-asof",
        "Point-in-time (as-of) series contract: value at time t, no look-ahead, revisions",
        ["rs-fin-compare"],
        "finance/asof.ts",
    ),
    (
        "f-backtest",
        "Backtest result schema: runs, equity, trades, parameters, benchmark",
        ["rs-fin-backtest", "f-money"],
        "finance/backtest.ts",
    ),
]
FIN_FOUNDATION_KEYS = {f[0] for f in FIN_FOUNDATIONS}
for key, title, deps, path in FIN_FOUNDATIONS:
    N(
        key,
        title,
        "feature",
        "P1",
        "P1",
        deps,
        f"Pure TypeScript module {DS}/src/{path} (no React). Tests {DS}/src/{path.replace('.ts', '.test.ts')} with "
        "hand-computed fixtures written in the test as literals (exact output). DoD: exact-output tests pass; no float "
        "arithmetic for money totals. Verify: "
        f"cd {DS} && npx vitest run src/{path.replace('.ts', '.test.ts')}",
        LABEL,
    )

# ---------------------------------------------------------------- P2: removal
REMOVE_SET = [
    "rich-text-editors",
    "code-editors",
    "markdown-editors",
    "pdf-viewers",
    "geospatial-maps",
    "choropleth-maps",
    "signature-pads",
    "file-uploaders",
    "drag-and-drop-dropzones",
]
N(
    "rm-tranche7",
    "Remove the nine third-party-dependent components (ADR-0015 set)",
    "task",
    "P1",
    "P2",
    ["g-adr", "g-owner-d7"],
    "Remove from scripts/components.json (ids 5.16, 5.17, 5.18, 5.41, 5.44, 5.45, 5.173, 5.174, 5.215), rerun "
    f"`pnpm --filter @scaffold/design-system generate` so stale generated files go, delete any presets for these slugs: "
    f"{', '.join(REMOVE_SET)}. Update the tranche-7 explicit list in scripts/gen_showcase_manifest.py. "
    "Update counts in docs (COLOR_GUIDELINES, STYLE_LANGUAGE, ADR-0015 text via new ADR-0016), not ADR-0014 body. "
    "Verify: python3 scripts/gen_showcase_manifest.py --check prints 0 placeholders; "
    f"grep -R -l -E 'RichTextEditors|CodeEditors|PDFViewers|SignaturePads|FileUploaders' {DS}/src returns nothing.",
    LABEL,
)

# ---------------------------------------------------------------- P3: family epics and component beads
FAMILIES = [
    # slug, title, id range (inclusive), kernel deps
    ("buttons", "Buttons and actions", (7, 13), ["k-theme", "k-responsive"]),
    ("text-inputs", "Text inputs and search", (14, 19), ["k-theme", "k-form", "k-listbox"]),
    (
        "input-types",
        "Typed inputs (email, URL, phone, currency, percent, PIN, masks)",
        (20, 28),
        ["k-form", "k-format", "k-listbox"],
    ),
    (
        "selection",
        "Selection controls (checkbox, radio, switch)",
        (29, 34),
        ["k-form", "k-roving", "k-theme"],
    ),
    (
        "date-color-rating",
        "Date, time, color and rating",
        (35, 43),
        ["k-form", "k-date", "k-color", "k-roving"],
    ),
    (
        "dropdowns-sliders",
        "Dropdowns, tags, transfer lists, sliders and steppers",
        (46, 56),
        ["k-listbox", "k-overlay", "k-placement", "k-form"],
    ),
    (
        "navigation",
        "Navigation, menus, tabs and pagination",
        (57, 81),
        ["k-roving", "k-overlay", "k-placement", "k-listbox"],
    ),
    (
        "feedback",
        "Feedback: toasts, alerts, progress, skeletons, empty and error states",
        (82, 94),
        ["k-overlay", "k-theme", "k-streaming"],
    ),
    (
        "overlays",
        "Overlays: modals, dialogs, popovers, tooltips, sheets, lightboxes",
        (95, 104),
        ["k-overlay", "k-placement", "k-theme"],
    ),
    ("badges-avatars", "Badges, tags, chips, avatars", (105, 112), ["k-theme"]),
    (
        "cards-text",
        "Cards, metric tiles, key-value and text blocks",
        (113, 123),
        ["k-responsive", "k-format", "k-theme"],
    ),
    (
        "lists-layout",
        "Lists, grids, layout, split panes and toolbars",
        (124, 140),
        ["k-roving", "k-responsive", "k-virtual"],
    ),
    (
        "tables-ledger",
        "Tables, grids, pivots and ledger statements",
        (141, 153),
        ["k-virtual", "k-format", "k-roving", "k-form"],
    ),
    (
        "charts",
        "Charts and order books",
        (154, 172),
        ["k-chart", "k-format", "k-perf", "k-streaming"],
    ),
    (
        "hierarchy-viz",
        "Hierarchy and relationship visuals",
        (175, 190),
        ["k-chart", "k-roving", "k-responsive"],
    ),
    (
        "timelines-planning",
        "Timelines, Gantt, calendars and kanban",
        (191, 194),
        ["k-chart", "k-date", "k-virtual"],
    ),
    (
        "disclosure",
        "Disclosure: accordions, carousels, panels, dividers spacing",
        (195, 199),
        ["k-roving", "k-responsive"],
    ),
    (
        "marketing-layout",
        "Layout primitives and section containers",
        (200, 207),
        ["k-responsive", "k-theme"],
    ),
    (
        "finance-feeds",
        "Financial tickers, feeds, audit and receipts",
        (208, 214),
        ["k-streaming", "k-format", "k-virtual"],
    ),
]
COMPOSED_DEPS = ["k-chart", "k-form"]

components = load_json(COMPONENTS)
by_id: dict[int, str] = {}
for entry in components:
    by_id[int(entry["id"].rsplit(".", 1)[1])] = entry["name"]

covered: dict[int, str] = {}
for slug, _title, (lo, hi), _deps in FAMILIES:
    for n_id in range(lo, hi + 1):
        if n_id in REMOVED_IDS:
            continue
        assert n_id not in covered, f"id {n_id} in two families: {covered[n_id]} and {slug}"
        assert n_id in by_id, f"family {slug} covers id {n_id} which is not in components.json"
        covered[n_id] = slug
missing_ids = sorted(set(by_id) - set(covered) - REMOVED_IDS)
assert not missing_ids, f"components.json ids not covered by any family: {missing_ids}"
assert set(by_id) >= REMOVED_IDS, "removed id not present in components.json"
retained = [by_id[n_id] for n_id in sorted(covered)]
assert len(retained) == len(components) - len(REMOVED_IDS), "retained count mismatch"

for slug, title, _rng, deps in FAMILIES:
    N(
        f"fam-{slug}",
        f"Family: {title}",
        "epic",
        "P2",
        "P3",
        deps,
        f"Refine every retained component in this family (one bead each). Kernels used: {', '.join(deps)}. "
        "Each component bead writes docs/research/<kebab>.md, refines its preset, adds tests and light/dark stories.",
        LABEL,
    )

N(
    "fam-composed",
    "Family: composed catalog modules (chart panels, control groups)",
    "epic",
    "P2",
    "P3",
    COMPOSED_DEPS,
    "Hand-written modules that compose kernels; not in components.json.",
    LABEL,
)

for slug, _title, (lo, hi), deps in FAMILIES:
    for n_id in range(lo, hi + 1):
        if n_id in REMOVED_IDS:
            continue
        name = by_id[n_id]
        kb = kebab(name)
        N(
            f"c-{kb}",
            f"Refine {name} ({kb})",
            "task",
            "P2",
            f"fam-{slug}",
            deps,
            f"Catalog component '{name}'. (1) Research record {DS}/docs/research/{kb}.md per COLOR/STYLE rules and "
            f"plan section 5.1. (2) Refine {DS}/src/components/presets/{kb}.tsx using kernels and tokens only; states "
            "default, empty, loading, error, disabled, invalid where applicable; responsive via container query. (3) Test "
            f"presets/{kb}.test.tsx: behaviour, ARIA role and name, empty state. (4) Light and dark stories. "
            f"Verify: {verify_cmd(kb)}. Close with the quoted output (A1).",
            LABEL,
        )

for kb in COMPOSED:
    N(
        f"c-{kb}",
        f"Refine {kb} (composed, hand-written catalog module)",
        "task",
        "P2",
        "fam-composed",
        COMPOSED_DEPS,
        f"Hand-written module {DS}/src/components/catalog/{kb}.tsx composes kernels. Keep its test and stories "
        f"(catalog/*.test.tsx). Add research record {DS}/docs/research/{kb}.md. Verify: "
        f"cd {DS} && npx vitest run src/components/catalog/{kb}.test.tsx",
        LABEL,
    )

# ---------------------------------------------------------------- P4: finance modules
FIN_FAMILIES = [
    ("fin-journal", "Trading journal", ["rs-fin-journal", "k-form", "k-responsive", "k-theme"]),
    (
        "fin-live",
        "Live trading system",
        ["rs-fin-live", "f-orders", "f-feed", "k-streaming", "k-virtual", "k-format"],
    ),
    (
        "fin-analytics",
        "Trade analytics",
        ["rs-fin-analytics", "f-metrics", "f-pnl", "k-chart", "k-format"],
    ),
    (
        "fin-tradebook",
        "Tradebook management",
        ["rs-fin-tradebook", "k-virtual", "k-form", "k-overlay", "f-money"],
    ),
    ("fin-ledger", "Trading ledger", ["rs-fin-ledger", "f-money", "k-virtual", "k-form"]),
    (
        "fin-charting",
        "Live charting system",
        ["rs-fin-charting", "f-bars", "k-chart", "k-streaming", "k-perf"],
    ),
    (
        "fin-backtest",
        "Historical and backtesting analysis",
        ["rs-fin-backtest", "f-backtest", "k-chart"],
    ),
    (
        "fin-compare",
        "Point-in-time comparison and metric visualization",
        ["rs-fin-compare", "f-asof", "k-chart", "k-roving"],
    ),
]
for slug, title, deps in FIN_FAMILIES:
    N(
        f"fam-{slug}",
        f"Finance family: {title}",
        "epic",
        "P1",
        "P4",
        deps,
        f"New financial components for {title.lower()}. Each module: research (rs-fin-* bead), preset, test with "
        "exact-output fixtures, light and dark stories, components.json entry, regenerate catalog.",
        LABEL,
    )

FIN_MODULES = [
    ("fin-journal", "fj-entry", "Trade journal entry editor", "trade-journal-entry-editor"),
    ("fin-journal", "fj-timeline", "Journal timeline", "journal-timeline"),
    ("fin-journal", "fj-review", "Trade review card", "trade-review-card"),
    ("fin-journal", "fj-checklist", "Pre-trade checklist", "pre-trade-checklist"),
    ("fin-live", "fl-ladder", "Price ladder (DOM)", "price-ladder"),
    ("fin-live", "fl-ticket", "Order ticket", "order-ticket"),
    ("fin-live", "fl-blotter", "Order blotter", "order-blotter"),
    ("fin-live", "fl-positions", "Positions with live P&L", "positions-live-pnl"),
    ("fin-live", "fl-watch", "Market watch list", "market-watch-list"),
    ("fin-live", "fl-account", "Account summary bar", "account-summary-bar"),
    ("fin-live", "fl-risk", "Risk exposure gauge", "risk-exposure-gauge"),
    ("fin-live", "fl-feed", "Feed status indicator", "feed-status-indicator"),
    ("fin-live", "fl-tape", "Time and sales tape", "time-and-sales-tape"),
    ("fin-analytics", "fa-equity", "Equity curve", "equity-curve"),
    ("fin-analytics", "fa-drawdown", "Drawdown chart", "drawdown-chart"),
    ("fin-analytics", "fa-hist", "P&L histogram", "pnl-histogram"),
    ("fin-analytics", "fa-maemfe", "MAE/MFE scatter", "mae-mfe-scatter"),
    ("fin-analytics", "fa-heat", "Hour by weekday performance heatmap", "hour-weekday-heatmap"),
    ("fin-analytics", "fa-kpi", "Performance KPI grid", "performance-kpi-grid"),
    ("fin-analytics", "fa-expect", "Expectancy table", "expectancy-table"),
    ("fin-tradebook", "ft-blotter", "Tradebook blotter (virtualized)", "tradebook-blotter"),
    ("fin-tradebook", "ft-filter", "Trade filter bar", "trade-filter-bar"),
    ("fin-tradebook", "ft-detail", "Trade detail drawer", "trade-detail-drawer"),
    ("fin-tradebook", "ft-tags", "Bulk tag actions", "bulk-tag-actions"),
    ("fin-tradebook", "ft-import", "Paste-based trade import", "trade-paste-import"),
    ("fin-tradebook", "ft-export", "Trade export menu", "trade-export-menu"),
    ("fin-ledger", "fg-tree", "Chart of accounts tree", "chart-of-accounts-tree"),
    ("fin-ledger", "fg-form", "Double-entry journal form", "double-entry-journal-form"),
    (
        "fin-ledger",
        "fg-register",
        "Account running-balance register",
        "account-running-balance-register",
    ),
    ("fin-ledger", "fg-balances", "Ledger balance summary", "ledger-balance-summary"),
    ("fin-charting", "fc-candle", "Live candlestick chart", "live-candlestick-chart"),
    ("fin-charting", "fc-ohlc", "Live OHLC bar chart", "live-ohlc-chart"),
    ("fin-charting", "fc-toolbar", "Chart toolbar (timeframes, chart type)", "chart-toolbar"),
    ("fin-charting", "fc-readout", "Crosshair OHLC readout", "crosshair-ohlc-readout"),
    (
        "fin-charting",
        "fc-overlays",
        "Indicator overlays (SMA, EMA, Bollinger, VWAP)",
        "indicator-overlays",
    ),
    ("fin-charting", "fc-volume", "Volume pane", "volume-pane"),
    ("fin-charting", "fc-rsi", "RSI pane", "rsi-pane"),
    ("fin-charting", "fc-macd", "MACD pane", "macd-pane"),
    ("fin-backtest", "fb-summary", "Backtest run summary", "backtest-run-summary"),
    ("fin-backtest", "fb-equity", "Strategy vs benchmark equity", "strategy-vs-benchmark-equity"),
    ("fin-backtest", "fb-sweep", "Parameter sweep heatmap", "parameter-sweep-heatmap"),
    ("fin-backtest", "fb-walk", "Walk-forward results table", "walk-forward-table"),
    ("fin-backtest", "fb-replay", "Historical replay scrubber", "historical-replay-scrubber"),
    ("fin-compare", "fp-rebase", "Rebased instrument comparison", "rebased-instrument-comparison"),
    ("fin-compare", "fp-asof", "Point-in-time as-of picker", "point-in-time-picker"),
    ("fin-compare", "fp-diff", "Snapshot diff table", "snapshot-diff-table"),
    ("fin-compare", "fp-spark", "Metric sparkline grid", "metric-sparkline-grid"),
    ("fin-compare", "fp-corr", "Correlation matrix", "correlation-matrix"),
    ("fin-compare", "fp-spread", "Spread chart", "spread-chart"),
]
FIN_MODULE_KEYS = {m[1] for m in FIN_MODULES}
FIN_DEPS_BY_FAMILY = {slug: deps for slug, _title, deps in FIN_FAMILIES}
for fam, key, name, slug in FIN_MODULES:
    N(
        key,
        f"Build {name} ({slug})",
        "task",
        "P2",
        f"fam-{fam}",
        FIN_DEPS_BY_FAMILY[fam],
        f"New catalog component '{name}'. Preset {DS}/src/components/presets/{slug}.tsx on kernels; test "
        f"presets/{slug}.test.tsx with exact-output fixtures from the finance foundation module; light and dark stories; "
        f'add {{ name: "{name}", id: <new> }} to components.json (new ids above 215) and regenerate. '
        f"Verify: {verify_cmd(slug)}. Close with quoted output (A1).",
        LABEL,
    )

# ---------------------------------------------------------------- P5: cross-cutting verification
N(
    "v-xbrowser",
    "Verify: Playwright matrix in Chromium, Firefox, WebKit over every catalog component",
    "task",
    "P1",
    "P5",
    [
        "k-xbrowser",
        "fam-buttons",
        "fam-text-inputs",
        "fam-input-types",
        "fam-selection",
        "fam-date-color-rating",
        "fam-dropdowns-sliders",
        "fam-navigation",
        "fam-feedback",
        "fam-overlays",
        "fam-badges-avatars",
        "fam-cards-text",
        "fam-lists-layout",
        "fam-tables-ledger",
        "fam-charts",
        "fam-hierarchy-viz",
        "fam-timelines-planning",
        "fam-disclosure",
        "fam-marketing-layout",
        "fam-finance-feeds",
        "fam-composed",
    ]
    + [f"fam-{f[0]}" for f in FIN_FAMILIES],
    "Render every story in three engines; record pass counts per engine in the close comment. Verify: "
    f"cd {DS} && npx playwright test --project=chromium --project=firefox --project=webkit (exact output quoted).",
    LABEL,
)
N(
    "v-theme",
    "Verify: every component story renders in light and dark with no hard-coded colours",
    "task",
    "P1",
    "P5",
    ["k-theme", "k-color"],
    "Check: no literal hex in src/components/** outside tokens; both themes render. "
    f"Verify: grep -R -n -E '#[0-9a-fA-F]{{6}}' {DS}/src/components | grep -v tokens | wc -l (must be 0), plus the dark-theme story run.",
    LABEL,
)
N(
    "v-responsive",
    "Verify: every component at 360, 768 and 1280 px with no overflow",
    "task",
    "P1",
    "P5",
    ["k-responsive"],
    "Playwright viewport check per story at 360, 768, 1280 px: document.scrollWidth <= viewport width. "
    "Verify: the viewport spec exits 0 in all three engines; quote the counts.",
    LABEL,
)
N(
    "v-perf",
    "Verify: 100k-point chart bench meets the frame budget",
    "task",
    "P1",
    "P5",
    ["k-perf", "c-line-charts", "c-candlestick-charts"],
    f"Run the bench: node {DS}/scripts/bench-chart.mjs (k-perf). Verify: exit 0 and the printed 100k-point frame time is "
    "within the budget set in research rs-canvas; quote the frame time.",
    LABEL,
)
N(
    "v-zero-deps",
    "Verify: runtime dependencies stay empty (D1)",
    "task",
    "P0",
    "P5",
    ["g-owner-d1"],
    f"Verify: node -e 'const p=require(\"./{DS}/package.json\");if(Object.keys(p.dependencies||{{}}).length)process.exit(1)' "
    "exits 0; quote the exit code.",
    LABEL,
)
N(
    "v-docs-manifest",
    "Verify: manifest, catalog counts and design docs are in sync",
    "task",
    "P1",
    "P5",
    ["rm-tranche7", "g-adr"],
    "Update COLOR_GUIDELINES, STYLE_LANGUAGE, docs/README and ADR-0015 counts only through ADR-0016. "
    "Verify: python3 scripts/gen_showcase_manifest.py --check and make docs-check both exit 0; quote the output.",
    LABEL,
)

# ---------------------------------------------------------------- P6: acceptance
N(
    "acc-trace",
    "Acceptance: trace R1-R11 to closed beads with quoted verify output",
    "task",
    "P1",
    "P6",
    [
        "v-xbrowser",
        "v-theme",
        "v-responsive",
        "v-perf",
        "v-zero-deps",
        "v-docs-manifest",
        "rm-tranche7",
    ]
    + [f"fam-{f[0]}" for f in FIN_FAMILIES],
    f"Write {DS}/docs/research/TRACE.md mapping each R-number in {PLAN} section 1 to its beads. Every bead named must be "
    "closed with its verify output quoted. Anything unverified is named as a gap, not closed. "
    "Verify: test -f docs/research/TRACE.md && grep -c '^| R' docs/research/TRACE.md prints 11.",
    LABEL,
)


# ---------------------------------------------------------------- section templates and rendering
def finalize() -> None:
    """Attach acceptance text and the template sections bd lint requires for each bead type."""
    for n in NODES:
        n["acc"] = ACCEPTANCE[n["type"]]
        sections: list[str] = []
        if n["type"] == "epic":
            sections.append(
                "## Success Criteria\nEvery child bead is closed with its quoted verify output; the phase or family DoD holds."
            )
        elif n["type"] == "spike":
            sections.append(
                "## Goal\nAnswer the research question in the title with at least three cited sources."
            )
            sections.append(
                "## Findings\nRecorded in the deliverable file named in the Verify line; this section points there."
            )
        elif n["type"] == "decision":
            sections.append(
                "## Rationale\nThe recommendation in the description, which the owner may override."
            )
            sections.append(
                "## Alternatives Considered\nThe other options listed in the description; the one not chosen is recorded with the answer."
            )
        n["sections"] = "\n\n".join(sections)


finalize()


def _node(key: str) -> dict | None:
    return next((m for m in NODES if m["key"] == key), None)


def verify_text(desc: str) -> str:
    """The command after the last 'Verify:' marker in a bead description."""
    idx = desc.rfind("Verify:")
    return desc[idx + len("Verify:") :].strip() if idx >= 0 else ""


def component_name(title: str) -> str:
    """The catalog name from a 'Refine <name> (<slug>)' title."""
    m = re.match(r"^Refine (.+?)(?: \([^()]*\))?$", title)
    return m.group(1) if m else title


def objective(n: dict) -> str:
    key, typ, title = n["key"], n["type"], n["title"]
    if key == "ROOT":
        return (
            "Every requirement R1-R11 in the plan is met by closed beads with quoted verify output."
        )
    if key in PHASES:
        return PHASES[key][1]
    if typ == "epic" and key.startswith("fam-"):
        return f"Every item in '{title}' is complete and verified with quoted output."
    if key.startswith("c-"):
        return f"Catalog component '{component_name(title)}' is a real, tested, light and dark, responsive implementation built on the kernels."
    if typ == "spike":
        return f"The research question in '{title}' is answered with cited sources in the deliverable file."
    if typ == "decision":
        return f"The owner's answer to '{title}' is recorded and reflected in ADR-0016."
    if key in FIN_FOUNDATION_KEYS:
        return f"A pure finance module with exact-output tests: {title}."
    if key in FIN_MODULE_KEYS:
        return f"'{title}' exists as a tested catalog component with exact-output fixtures."
    if key in KERNEL_KEYS:
        return f"Kernel: {title}, built, tested and documented."
    if key == "rm-tranche7":
        return "The nine third-party-dependent components are removed from the catalog, generator, manifest and docs."
    if key == "acc-trace":
        return "Each requirement R1-R11 maps to closed beads with quoted verify output; any gap is named, not closed."
    return f"The gate in '{title}' passes with its verify output quoted."


def context(n: dict) -> str:
    parent = _node(n["parent"]) if n["parent"] else None
    where = f"parent '{parent['title']}'" if parent else "no parent"
    if n["key"].startswith("c-"):
        return (
            f"Plan {PLAN} sections 2 and 5; {where}; catalog source {DS}/scripts/components.json."
        )
    if n["type"] == "spike":
        return f"Plan {PLAN} section 3 (research protocol, requirement R10); {where}."
    if n["type"] == "decision":
        return f"Plan {PLAN} section 10 (open owner decisions); ADR-0015 for tranche 7; {where}."
    if n["key"] in FIN_MODULE_KEYS or (n["parent"] or "").startswith("fam-fin-"):
        return f"Plan {PLAN} section 6 (financial modules); {where}."
    return f"Plan {PLAN} sections 4 and 7 (architecture and phases); {where}."


def predecessors(n: dict) -> str:
    if n["key"].startswith("c-"):
        return (
            "none; sibling components in the same family are independent once their kernels exist."
        )
    if n["key"] == "acc-trace":
        return "all P5 verification beads (soft ordering)."
    return "none."


def impediments(n: dict) -> str:
    if n["key"] in ("g-owner-d1", "g-owner-d7"):
        return (
            "none; owner answered 2026-12-12 (option a for D1, remove all nine for D7); see notes."
        )
    if n["key"] == "rm-tranche7":
        return "none; owner decision D7 answered 2026-12-12 (remove all nine); see notes."
    return "none known beyond the Dependencies line."


def dod(n: dict, own_id: str) -> str:
    """Definition of Done: a command that must pass. Epics check that no child is still open."""
    if n["key"] == "ROOT":
        return f"`bd list --label {LABEL} --status open,in_progress,blocked --json` returns []."
    if n["type"] == "epic":
        return f"`bd list --parent {own_id} --status open,in_progress,blocked --json` returns []."
    cmd = verify_text(n["desc"])
    return (
        f"exit 0 for: {cmd} ; output quoted in the close comment."
        if cmd
        else "no verify command (lint failure)."
    )


def render(n: dict, ids: dict[str, str]) -> str:
    """Full bead description with every template label on its own line (matches scripts/bead_lint.py)."""
    own = ids.get(n["key"], "<unassigned>")
    dep_ids = [ids[d] for d in n["deps"] if d in ids]
    flat = " ".join(n["desc"].split())
    lines = [
        f"Objective: {objective(n)}",
        f"Description: {flat}",
        f"Definition of Done: {dod(n, own)}",
        f"Context: {context(n)}",
        f"Dependencies: {', '.join(dep_ids) if dep_ids else 'none'}",
        f"Predecessors: {predecessors(n)}",
        f"Impediments: {impediments(n)}",
        "Status: open",
        "Activity Log:",
        f"- {DATE}: created by plan/2026-12-12_design-system-finance-beads-spec.py.",
        'Decisions: none yet (append with `bd update <id> --append-notes "Decision: ..."`).',
    ]
    text = "\n".join(lines)
    if n["sections"]:
        text += "\n\n" + n["sections"]
    return text + "\n"


def load_bead_lint():
    """The repo's own bead lint, loaded from its file so the rules are applied as written."""
    spec = importlib.util.spec_from_file_location(
        "bead_lint", ROOT_DIR / "scripts" / "bead_lint.py"
    )
    if spec is None or spec.loader is None:
        sys.exit("cannot load scripts/bead_lint.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.lint_issue


# ---------------------------------------------------------------- driver
def check() -> None:
    lint_issue = load_bead_lint()
    fake = {n["key"]: f"id-{n['key']}" for n in NODES}
    problems: list[str] = []
    for n in NODES:
        text = render(n, fake)
        if PLACEHOLDER.search(text):
            problems.append(f"{n['key']}: unformatted placeholder")
        for p in lint_issue({"description": text}):
            problems.append(f"{n['key']}: {p}")
        if n["type"] != "epic" and "Verify" not in n["desc"]:
            problems.append(f"{n['key']}: no Verify command")
    types: dict[str, int] = {}
    for n in NODES:
        types[n["type"]] = types.get(n["type"], 0) + 1
    comp = [n for n in NODES if n["key"].startswith("c-")]
    print(f"nodes={len(NODES)} types={types}")
    print(
        f"component beads={len(comp)} (retained catalog {len(retained)} + composed {len(COMPOSED)})"
    )
    if problems:
        print(f"LINT FAILED: {len(problems)} problem(s)")
        for p in problems[:50]:
            print("  -", p)
        sys.exit(1)
    print("lint: 0 problems (bead_lint rules applied to every rendered description)")


def bd_cmd(args: list[str]) -> str:
    out = subprocess.run(args, cwd=ROOT_DIR, capture_output=True, text=True, check=True)
    return out.stdout


def repair() -> None:
    """Rewrite every bead's description (all template fields) and acceptance from this spec."""
    ids = load_json(IDS_JSON)
    missing = [n["key"] for n in NODES if n["key"] not in ids]
    if missing:
        sys.exit(f"keys without ids in {IDS_JSON.name}: {missing}")
    for n in NODES:
        bd_cmd(["bd", "update", ids[n["key"]], "-d", render(n, ids), "--acceptance", n["acc"]])
        print("repaired", n["key"], ids[n["key"]], flush=True)
    print(f"repaired {len(NODES)} beads")


def create() -> None:
    ids: dict[str, str] = {}

    def dump() -> None:
        IDS_JSON.write_text(json.dumps(ids, indent=2, sort_keys=True) + "\n")

    try:
        for n in NODES:
            args = [
                "bd",
                "create",
                n["title"],
                "--type",
                n["type"],
                "-p",
                n["prio"],
                "-d",
                n["desc"],
                "--acceptance",
                n["acc"],
                "--silent",
            ]
            if n["labels"]:
                args += ["-l", n["labels"]]
            if n["parent"]:
                args += ["--parent", ids[n["parent"]]]
            for d in n["deps"]:
                args += ["--deps", ids[d]]
            ids[n["key"]] = bd_cmd(args).strip().splitlines()[-1]
            print(n["key"], ids[n["key"]], flush=True)
    finally:
        dump()
    print(f"created {len(ids)} beads; map -> {IDS_JSON.relative_to(ROOT_DIR)}")
    repair()


if __name__ == "__main__":
    if "--create" in sys.argv:
        check()
        create()
    elif "--repair" in sys.argv:
        check()
        repair()
    else:
        check()
