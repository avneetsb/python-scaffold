# Design-system uplift and financial product modules

Date: 2026-12-12 · Package: `frontend/design-system` · Ledger: `.beads/` (prefix `scaffold`)
Beads tree: `plan/2026-12-12_design-system-finance-beads-spec.py` (create with `--create`)
Supersedes the open tranche-7 bead `scaffold-85f.7` for scope (see D7). Does not close any existing bead.

## 1. Requirements (traceable; each maps to beads in section 9)

- **R1** Deep web research on every component: best practice, latest design, libraries, UI guidelines. Findings recorded per component.
- **R2** Refine every component with its own recorded findings.
- **R3** No third-party library in the runtime. Learn from external systems; build in-house with extensibility, rendering performance and modularity.
- **R4** One design system: a single token set and one set of kernels for every component.
- **R5** Light and dark themes for every component.
- **R6** Responsive design for every component.
- **R7** Chrome, Safari and Firefox support, verified in all three engines.
- **R8** Remove code and rich-text editors, PDF viewers, maps, signature pads and uploaders (plus two components that need markdown or file-drop dependencies, per ADR-0015).
- **R9** Add the components needed for financial products: trading journal, live trading system, trade analytics, tradebook management, trading ledger, live charting, historical and backtesting analysis, and point-in-time comparison and visualization of instruments and metrics.
- **R10** Research all requirements before choosing the implementation approach (section 3, plus one research bead per domain).
- **R11** A beads tree that converts into one pi goal without omissions. Goal mirror is capped at 50 tasks (goal-beads-mapping skill); beads stay the source of truth.

## 2. Current state (measured 2026-12-12, not from memory)

- `scripts/gen_showcase_manifest.py --check` → `manifest current: 231 components, 9 placeholders`. The 9 are the tranche-7 set.
- `frontend/design-system/src/components/presets/`: 204 hand-written modules. **39 of them are 20 lines or fewer**, e.g. `presets/horizontal-rules.tsx` is 8 lines and renders a bare `<hr>`, and `presets/area-charts.tsx` is a 12-line config over `createChartPreset`.
- `components/kernels/`: one SVG chart engine (`charts.tsx`), a control set (`controls.tsx`) and a pure data-contract module (`chart-contracts.ts`). No overlay, listbox, menu, tabs, virtualization, streaming, responsive or theme kernels.
- Styling: `tokens/tokens.css` contains two `[data-theme="dark"]` selectors and no `prefers-color-scheme`. `styles/base.css` has 2 `@media` rules and **0 `@container` rules**. Responsiveness is not built in.
- Runtime dependencies: none (`dependencies: []`; peers `react`, `react-dom`). Dev tooling: Storybook, Vitest, ESLint, TypeScript.
- Catalog state conflicts with the ADR: ADR-0014 says tranches 2–6 are "implemented", and presets exist for them, but most are thin config wrappers. The epic `scaffold-85f` marks tranches 2–6 open. This plan treats the thin presets as **not meeting R1/R2**, which is the owner's complaint.
- Git: 24 changed paths (checked 2026-12-12), none under `frontend/design-system` (`git status --short -- frontend/design-system` → 0). Unrelated changes in `services/` and `libs/` are outside this plan.

## 3. Research (preliminary; deep per-component research is scheduled in section 9)

Sources were retrieved this session with web_search (2026-12-12). Each claim below is quoted from those results.

1. W3C APG dialog pattern (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): "Windows under a modal dialog are inert. That is, users cannot interact with content outside an active dialog window." → decision: overlays need a real inert/modal kernel.
2. W3C APG listbox (https://www.w3.org/WAI/ARIA/apg/patterns/listbox/): "When a single-select listbox receives focus: If none of the options are selected before the listbox receives focus, the first option receives focus." → decision: one listbox kernel behind combobox, select, menu and autocomplete.
3. W3C APG combobox (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/): a combobox "is an input widget that has an associated popup" → one combobox kernel serves autocomplete, multi-select, cascading and command palette.
4. Browser support, caniuse popover (https://caniuse.com/wf-popover): Chrome supported from 116, Firefox from 125, Safari from 17.0. → native `popover` and `<dialog>` are usable as the base for overlays, with a JS fallback below those versions.
5. Anchor positioning, nowyoucanuse Baseline grid (https://nowyoucanuse.com/grid.html): anchor positioning is listed with "Chrome 157 Firefox 162 Safari 27 Edge 157", Baseline date Dec 8 2026. caniuse (https://caniuse.com/css-anchor-positioning) shows Chrome "Partial support" for 125–162. → decision: positioning uses a JS placement kernel with anchor positioning as progressive enhancement only.
6. Container style queries, same grid: "Container style queries with the @container at-rule apply styles to an element based on…" newly available May 2026. → decision: responsiveness via container queries per component, with a viewport fallback.
7. SVG vs canvas, ApexCharts (https://apexcharts.com/blog/svg-vs-canvas-charts/): the choice "is about how many marks you draw, whether users interact with individual data points, and whether the chart has to be accessible."
8. ApexCharts Strata (https://apexcharts.com/blog/apexcharts-canvas-renderer-strata/): hybrid rendering: "Series bodies (bars, points, candles) | Canvas", "Axes and grid | SVG". → decision: chart engine = canvas series body + SVG axes, labels and accessible description.
9. TradeCanvas performance (https://tradecanvas.dev/docs/performance/): "Two canvases — a scene canvas … and a thin top canvas for the crosshair, legend and other pointer-tied visuals"; per-frame cost "bounded by what is on screen". → decision: two-layer canvas (scene + pointer overlay), windowed data.

**Learned, not used (no third-party runtime):** react-stockcharts and d3fc appear in this session's search results (sources 4–5 of the canvas query) and are references for behaviour only. TradingView Lightweight Charts, Radix and React Aria were not retrieved this session; they are named as candidates for the per-component research beads, not as cited evidence. No code is copied.

**Open research (scheduled, not done here):** per-component APG keyboard contracts, competitor/design-system survey per component (3+ systems per component), contrast checks per token pair, Firefox and Safari behaviour for each kernel, financial-domain conventions for each module (order ticket, blotter, P&L methods, backtest metrics, point-in-time semantics).

## 4. Architecture decisions

- **D1 No third-party runtime.** Runtime `dependencies` must stay empty. Dev tooling is allowed only for testing: Vitest (already present), Playwright (already in `ui-app` devDependencies; add to design-system for cross-engine tests). **Owner decision needed:** accept Playwright as dev tooling (D1-open).
- **D2 Layering:** tokens → primitives → kernels → presets → catalog. Presets may compose kernels only; no preset imports another preset.
- **D3 Kernels (one each):** theme, container-responsive, overlay (native `<dialog>` and `popover` plus inert and focus management), placement (anchor-positioning progressive enhancement), listbox/combobox, menu/roving-focus, tabs, virtualized list and table, form field (label, description, error, `aria-describedby`), date grid, color (contrast), chart engine (canvas scene + pointer layer + SVG axes), streaming value (flash without layout shift), number formatting (`Intl` only), time and session.
- **D4 Themes:** one token set. Light is default. Dark is `[data-theme="dark"]` and `prefers-color-scheme: dark` when no explicit theme. Brand and semantic hues stay constant; only surfaces, borders and text flip (COLOR_GUIDELINES rule). Every component story is rendered in both themes.
- **D5 Responsive:** every component declares container-query breakpoints (`sm`, `md`, `lg`) on its own root, so it adapts inside any parent. Viewport media queries are a fallback only.
- **D6 Browser policy:** test matrix Chromium, Firefox, WebKit (Safari engine). Every feature used has a documented fallback where support lags (popover before Firefox 125, anchor positioning before Firefox 162).
- **D7 Tranche 7 removal.** Remove the nine components: `rich-text-editors`, `code-editors`, `markdown-editors` (editor dependencies), `pdf-viewers`, `geospatial-maps`, `choropleth-maps`, `signature-pads`, `file-uploaders`, `drag-and-drop-dropzones` (file-drop). Remove them from `scripts/components.json`, the generator, the barrel and the stories. Record in ADR-0016 that this supersedes `scaffold-85f.7`. Note: `components.json` ids (`scaffold-xjx.5.N`) live in a ledger not present in this store; they are provenance labels, not addressable work.
- **D8 Financial numerics:** money is integer minor units or decimal strings, never float arithmetic for totals. Display via `Intl.NumberFormat`. Tick size and lot size come from the instrument model.
- **D9 Live data:** the feed adapter is transport-agnostic. It takes sequence numbers, detects gaps, reconnects with backoff, and applies backpressure by coalescing updates to one frame.
- **D10 Accessibility:** every interactive component follows its APG pattern and is keyboard-complete. Charts expose a data-table alternative and a text summary (`describeSeries`).

## 5. Per-component definition of done (applies to every component bead)

1. **Research record** at `frontend/design-system/docs/research/<kebab>.md` with: best-practice rules (cited URL + quote from this session's fetch output), at least three external design systems surveyed (learned, not used), the APG keyboard contract (if interactive), responsive behaviour, dark-theme token mapping, browser notes for Chrome, Safari, Firefox, and the decision with its reason.
2. **Refinement** uses only kernels and tokens. States: default, empty, loading, error, disabled, invalid where applicable. Responsive via container queries.
3. **Tests:** behaviour test `presets/<kebab>.test.tsx` (interaction changes output, not a fixed string); ARIA role and name assertions; empty-state assertion.
4. **Stories:** light and dark story.
5. **Verify command:** `cd frontend/design-system && npx vitest run src/components/presets/<kebab>.test.tsx` and `python3 scripts/gen_showcase_manifest.py --check`. Quote the output in the close comment (A1 completion gate).

## 6. Financial modules (R9)

Foundations: money and decimal arithmetic; instrument model (tick, lot, currency, session); OHLCV bar model and aggregation; streaming feed contract (sequence gaps, reconnect, coalescing); order state machine; FIFO and average-cost P&L; metrics library (win rate, expectancy, profit factor, Sharpe, Sortino, max drawdown, MAE/MFE); point-in-time (as-of) series contract; backtest result schema.

Modules: trading journal (entry editor, timeline, review card, pre-trade checklist); live trading (price ladder, order ticket, order blotter, positions with live P&L, market watch, account summary, risk gauge, feed status, time-and-sales); trade analytics (equity curve, drawdown, P&L histogram, MAE/MFE scatter, hour×weekday heatmap, KPI grid, expectancy table); tradebook (virtualized blotter, filter bar, detail drawer, bulk tagging, CSV paste import, export); trading ledger (account tree, double-entry form with balance check, running-balance register, balance summary); live charting (candlestick and OHLC on canvas, streaming, toolbar, crosshair readout, SMA/EMA/Bollinger/VWAP overlays, volume, RSI and MACD panes); backtesting (run summary, strategy-vs-benchmark equity, parameter-sweep heatmap, walk-forward table, replay scrubber); point-in-time comparison (rebased instrument comparison, as-of picker, snapshot diff table, metric sparkline grid, correlation matrix, spread chart).

CSV import is paste-based. The file-upload path is removed with the uploaders (D7), so the import wizard takes pasted text.

## 7. Phases

- **P0** Governance and research: ADR-0016, owner decisions, research beads per domain and engine.
- **P1** Foundation kernels (section 4, D3) and finance foundations (section 6).
- **P2** Remove tranche 7 (D7).
- **P3** Refine the 200 retained catalog components plus 2 composed components, family by family, each on its family's kernels.
- **P4** Finance modules, each on its finance foundations and the chart engine.
- **P5** Cross-cutting verification: Playwright across three engines, light and dark screenshot checks, responsive checks at 360, 768 and 1280 px, perf bench (100k-point series, frame budget), manifest regeneration, docs sync.
- **P6** Acceptance: a trace from each R-number to the beads that close it.

## 8. Risks and mitigations

- **Scope size.** About 330 beads. Each has a verify command, so progress is measurable per bead. Goal mirror uses goal-beads-mapping to stay ≤50 tasks.
- **Thin presets masked as done.** The DoD requires a research record and a behaviour test, which the current 8-line presets cannot pass.
- **Cross-browser gaps.** Playwright runs catch them; fallbacks are documented per feature (D6).
- **Financial correctness.** Money and P&L beads have exact-output tests against hand-computed fixtures.
- **Ledger ids.** `scaffold-xjx.*` ids are not in this store (checked 2026-12-12). New beads use `scaffold-` ids. The old epic is referenced by text only.

## 9. Bead tree

Created by `plan/2026-12-12_design-system-finance-beads-spec.py --create`. The script writes `plan/2026-12-12_design-system-finance-ids.json` with the key→id map. Each component bead's title names the catalog component and its kebab slug. Dependencies: each family depends on the kernels it uses; finance modules depend on finance foundations and the chart engine; P5 verification beads depend on the P3 and P4 family epics (their component beads sit under those epics).

## 10. Owner decisions (resolved 2026-12-12)

- **D1 (answered: option a):** accept `@playwright/test` as a dev-only cross-engine test tool. Runtime dependencies stay empty. Bead `scaffold-rx1.1.2`.
- **D7 (answered: remove all nine):** remove the nine ADR-0015 third-party-dependent components, including `markdown-editors` and `drag-and-drop-dropzones` beyond the brief's seven. Bead `scaffold-rx1.1.3`; `rm-tranche7` may now run.
- **Supersession (pending):** ADR-0016 must record D1 and D7 and state that it supersedes the scope of `scaffold-85f.7`. Bead `g-adr` tracks this. `scaffold-85f.7` is not closed by this plan.

## 11. Created tree (2026-12-12)

- Root epic: `scaffold-rx1`. Key→id map: `plan/2026-12-12_design-system-finance-ids.json` (344 entries).
- Created by the beads spec; every bead's description carries the ten bead-lint fields; `python3 scripts/bead_lint.py --open` reports 0 problems.
- Nothing is closed. Goal focus is off in this session; no pi goal has been created.
