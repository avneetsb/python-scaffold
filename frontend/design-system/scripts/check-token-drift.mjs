/* global console, process */
// Drift check (scaffold-rx1.7.5): every COLOR_BRAND_* constant in src/tokens/colors.ts
// must equal the matching --ds-color-brand-* property in src/tokens/tokens.css.
// Exits 1 on any mismatch or missing pair. Reads files as text; no runtime deps.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(resolve(root, "src/tokens/tokens.css"), "utf8");
const ts = readFileSync(resolve(root, "src/tokens/colors.ts"), "utf8");

const cssValues = new Map();
for (const m of css.matchAll(/--ds-color-(brand-\d+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
  cssValues.set(m[1], m[2].toLowerCase());
}

let checked = 0;
const problems = [];
for (const m of ts.matchAll(/export const COLOR_BRAND_(\d+)\s*=\s*"(#[0-9a-fA-F]{6})"/g)) {
  const token = `brand-${m[1]}`;
  const value = m[2].toLowerCase();
  checked += 1;
  if (!cssValues.has(token)) {
    problems.push(`${token}: no --ds-color-${token} in tokens.css`);
  } else if (cssValues.get(token) !== value) {
    problems.push(`${token}: colors.ts ${value} != tokens.css ${cssValues.get(token)}`);
  }
}

if (checked === 0) {
  problems.push("no COLOR_BRAND_* constants found in colors.ts (check the pattern)");
}
for (const p of problems) console.log(`DRIFT: ${p}`);
console.log(`token drift: checked ${checked} pair(s), problems ${problems.length}`);
process.exit(problems.length === 0 ? 0 : 1);
