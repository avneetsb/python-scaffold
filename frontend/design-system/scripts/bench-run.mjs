// Runs the 100k-point chart bench against the real drawSeries and prints the median frame time.
// Budget: 16.7 ms per frame (60 fps), docs/research/canvas.md. Exit 1 when over budget.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "bench-run-"));
const entry = join(dir, "entry.ts");
writeFileSync(
  entry,
  `import { drawSeries } from "${join(here, "../src/components/kernels/chart-canvas.ts")}";
import { benchChart, DEFAULT_FRAME_BUDGET_MS, frameBudgetGate } from "${join(here, "../src/components/scripts/bench-chart.mjs")}";
const ctx = { calls: 0, strokeStyle: "", lineWidth: 0, beginPath() {}, moveTo() {}, lineTo() { this.calls++; }, stroke() {} };
const result = benchChart({ draw: drawSeries, ctx, n: 100000, runs: 5 });
const gate = frameBudgetGate(result, DEFAULT_FRAME_BUDGET_MS);
console.log(JSON.stringify({ n: result.n, runs: result.runs, pixels: result.pixels, medianMs: Number(result.medianMs.toFixed(3)), maxMs: Number(result.maxMs.toFixed(3)), budgetMs: gate.budgetMs, pass: gate.pass }));
process.exit(gate.pass ? 0 : 1);
`,
);
const out = join(dir, "bench.mjs");
const esbuildBin = join(here, "../node_modules/.bin/esbuild");
execFileSync(
  esbuildBin,
  [entry, "--bundle", "--platform=node", "--format=esm", `--outfile=${out}`, "--log-level=error"],
  { stdio: "inherit" },
);
await import(pathToFileURL(out).href);
