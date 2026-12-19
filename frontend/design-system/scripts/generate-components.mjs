#!/usr/bin/env node
/**
 * Generates the design-system component catalog.
 *
 * Source of truth: scripts/components.json — the bead-enumerated component
 * list (… 5.215). For each entry this emits a typed React
 * component, a Storybook story, and a barrel index under src/components/catalog.
 *
 * Re-run after editing the list: `pnpm generate`.
 */
/* eslint-disable no-undef -- build script runs under Node, not the browser. */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const catalogDir = resolve(here, "../src/components/catalog");
const componentsPath = resolve(here, "components.json");
let entries;
try {
  entries = JSON.parse(readFileSync(componentsPath, "utf8"));
} catch (error) {
  throw new Error(`cannot read the component list at ${componentsPath}: ${error.message}`);
}

// Data-display components render an optional `items` list; everything else uses
// the base surface props. The split is cosmetic plus a small prop affordance.
const DATA_HINTS = [
  " chart",
  " graph",
  " plot",
  " table",
  " grid",
  " list",
  " feed",
  " board",
  " matrix",
  " tree",
  " calendar",
  " timeline",
  " gantt",
  " kanban",
  " heatmap",
  " map",
  " treemap",
  " sankey",
  " funnel",
  " waterfall",
  " gauge",
  " radar",
  " histogram",
  " scatter",
  " bubble",
  " candlestick",
  " ohlc",
  " sparkline",
  " network",
  " flowchart",
  " ledger",
  " journal",
  " balance",
  " income",
  " cash",
  " reconciliation",
  " order book",
  " depth",
  " ticker",
  " quote",
  " audit",
  " activity",
  " transaction",
  " receipt",
  " invoice",
  " pdf",
  " viewer",
  " preview",
  " log",
  " report",
  " dashboard",
  " metric",
  " tile",
  " kpi",
  " stat",
];

function isData(name) {
  const n = ` ${name.toLowerCase()} `;
  return DATA_HINTS.some((h) => n.includes(h));
}

function toPascal(name) {
  const cleaned = name.replace(/\([^)]*\)/g, " ").trim();
  return cleaned
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((t) => (/^[A-Z0-9]+$/.test(t) ? t : t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()))
    .join("");
}

function toKebab(name) {
  return name
    .replace(/\([^)]*\)/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeStr(s) {
  return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function componentFile({ pascal, kebab, name, data }) {
  const label = escapeStr(name);
  if (data) {
    return `import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ${pascal}Props extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * ${name} — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ${pascal}({ items, ...props }: ${pascal}Props) {
  return (
    <DsSurface component="${kebab}" label="${label}" {...props}>
      {items ? (
        <ul className="ds-surface__list">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : undefined}
    </DsSurface>
  );
}
`;
  }
  return `import { DsSurface, type DsSurfaceProps } from "../surface";

export type ${pascal}Props = Omit<DsSurfaceProps, "component" | "label">;

/**
 * ${name} — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ${pascal}(props: ${pascal}Props) {
  return <DsSurface component="${kebab}" label="${label}" {...props} />;
}
`;
}

function storyFile({ pascal, kebab, name, data }) {
  const title = data ? `Catalog/Data/${escapeStr(name)}` : `Catalog/Components/${escapeStr(name)}`;
  if (data) {
    return `import type { Meta, StoryObj } from "@storybook/react";

import { ${pascal} } from "./${kebab}";

const meta = {
  title: "${title}",
  component: ${pascal},
  tags: ["autodocs"],
} satisfies Meta<typeof ${pascal}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
`;
  }
  return `import type { Meta, StoryObj } from "@storybook/react";

import { ${pascal} } from "./${kebab}";

const meta = {
  title: "${title}",
  component: ${pascal},
  tags: ["autodocs"],
} satisfies Meta<typeof ${pascal}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
`;
}

// Chart entries are implemented in src/components/presets (hand-written, not generated). The catalog
// file re-exports the preset, so regeneration keeps the real data contract instead of a placeholder.
// Implemented components are the hand-written modules in presets/. Deriving the set from the directory
// means a new implementation is picked up automatically and no list has to be kept in step by hand.
const presetsDir = resolve(here, "../src/components/presets");
const SUPPORT_MODULES = new Set(["chart-preset", "prepare"]);
const PRESET_KEBABS = new Set(
  existsSync(presetsDir)
    ? readdirSync(presetsDir)
        .filter((f) => f.endsWith(".tsx") && !/\.(test|stories)\.tsx$/.test(f))
        .map((f) => f.replace(/\.tsx$/, ""))
        .filter((k) => !SUPPORT_MODULES.has(k))
    : [],
);

function presetComponentFile({ pascal, kebab }) {
  return `export { ${pascal}, type ${pascal}Props } from "../presets/${kebab}";\n`;
}

function presetStoryFile({ pascal, kebab, name }) {
  return `import type { Meta, StoryObj } from "@storybook/react";

import { ${pascal} } from "./${kebab}";

const meta = {
  title: "Catalog/Data/${escapeStr(name)}",
  component: ${pascal},
  tags: ["autodocs"],
} satisfies Meta<typeof ${pascal}>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
`;
}

// Hand-written catalog modules: the generator never deletes or overwrites these, and re-exports them.
const HAND_WRITTEN = ["chart-panels", "control-groups"];
const isHandWritten = (file) =>
  HAND_WRITTEN.some((k) => [`${k}.tsx`, `${k}.stories.tsx`, `${k}.test.tsx`].includes(file));

// Regenerate generated files from scratch so removed components do not linger; keep hand-written ones.
mkdirSync(catalogDir, { recursive: true });
for (const file of readdirSync(catalogDir)) {
  if (!isHandWritten(file)) rmSync(resolve(catalogDir, file), { recursive: true, force: true });
}

const seenKebab = new Map();
const seenPascal = new Map();
const barrel = [];
for (const entry of entries) {
  const name = entry.name;
  const pascal = toPascal(name);
  const kebab = toKebab(name);
  if (!pascal || !kebab) {
    throw new Error(`cannot derive identifiers for component: ${name}`);
  }
  if (seenKebab.has(kebab)) {
    throw new Error(
      `duplicate kebab identifier "${kebab}" for "${name}" and "${seenKebab.get(kebab)}"`,
    );
  }
  if (seenPascal.has(pascal)) {
    throw new Error(
      `duplicate Pascal identifier "${pascal}" for "${name}" and "${seenPascal.get(pascal)}"`,
    );
  }
  seenKebab.set(kebab, name);
  seenPascal.set(pascal, name);
  const data = isData(name);
  if (PRESET_KEBABS.has(kebab)) {
    writeFileSync(resolve(catalogDir, `${kebab}.tsx`), presetComponentFile({ pascal, kebab }));
    writeFileSync(
      resolve(catalogDir, `${kebab}.stories.tsx`),
      presetStoryFile({ pascal, kebab, name }),
    );
    barrel.push(`export * from "./${kebab}";`);
    continue;
  }
  writeFileSync(resolve(catalogDir, `${kebab}.tsx`), componentFile({ pascal, kebab, name, data }));
  writeFileSync(
    resolve(catalogDir, `${kebab}.stories.tsx`),
    storyFile({ pascal, kebab, name, data }),
  );
  barrel.push(`export * from "./${kebab}";`);
}

for (const k of HAND_WRITTEN) {
  if (seenKebab.has(k))
    throw new Error(`generated component collides with hand-written module "${k}"`);
  barrel.push(`export * from "./${k}";`);
}
writeFileSync(resolve(catalogDir, "index.ts"), `${barrel.join("\n")}\n`);
console.log(`generated ${entries.length} components + stories + barrel in src/components/catalog`);
