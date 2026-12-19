import { describe, expect, it } from "vitest";

import * as DesignSystem from "@scaffold/design-system";

import { findMissingComponents } from "./coverage-logic";
import { SHOWCASE_COMPONENTS } from "./manifest";

// Spec: docs/specs/homepage-showcase.md, scenario "new component exported but not added -> coverage
// test fails and names it". Read from the export list, not a hand-kept array.
describe("homepage showcase coverage", () => {
  it("lists every exported design-system component", () => {
    const exported = Object.keys(DesignSystem).length;
    const missing = findMissingComponents(
      DesignSystem as Record<string, unknown>,
      SHOWCASE_COMPONENTS,
    );
    expect(exported).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });

  it("fails and names a component that is exported but not in the manifest", () => {
    // A synthetic export stands in for a component added to the design system without a regeneration.
    const withNewComponent = { ...DesignSystem, BrandNewWidget: () => null };
    const missing = findMissingComponents(
      withNewComponent as Record<string, unknown>,
      SHOWCASE_COMPONENTS,
    );
    expect(missing).toEqual(["BrandNewWidget"]);
  });
});
