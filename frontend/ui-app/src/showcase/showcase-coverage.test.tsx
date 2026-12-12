import { describe, expect, it } from "vitest";

import * as DesignSystem from "@scaffold/design-system";

import { SHOWCASE_COMPONENTS } from "./manifest";

// A runtime export is a React component when its name is capitalised and its value is a function
// (function component) or an object with a $$typeof marker (forwardRef / memo). Types, tokens,
// and constants are erased or lower-case and are not components.
function isComponentExport(name: string, value: unknown): boolean {
  if (!/^[A-Z]/.test(name)) return false;
  if (typeof value === "function") return true;
  return typeof value === "object" && value !== null && "$$typeof" in value;
}

// Spec: docs/specs/homepage-showcase.md, scenario "new component exported but not added -> coverage
// test fails and names it". Read from the export list, not a hand-kept array.
describe("homepage showcase coverage", () => {
  it("lists every exported design-system component", () => {
    const exported = Object.entries(DesignSystem)
      .filter(([name, value]) => isComponentExport(name, value))
      .map(([name]) => name)
      .sort();
    const shown = new Set<string>(SHOWCASE_COMPONENTS);
    const missing = exported.filter((name) => !shown.has(name));
    expect(exported.length).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
