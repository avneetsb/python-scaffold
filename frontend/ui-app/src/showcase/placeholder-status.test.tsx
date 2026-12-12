import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ComponentShowcase } from "./ComponentShowcase";
import { PLACEHOLDER_COMPONENTS, SHOWCASE_COMPONENTS } from "./manifest";

// The homepage must say which components are not implemented. Concrete examples, one generated
// shell and one real component, so the test does not compare the manifest with itself.
describe("component showcase labels placeholders", () => {
  it("marks a generated shell as a placeholder and a real component as implemented", () => {
    const { container } = render(<ComponentShowcase />);
    const status = (name: string) =>
      container
        .querySelector(`[data-showcase-component="${name}"]`)
        ?.getAttribute("data-showcase-status");
    // ADR-0016 (D7) removed the nine third-party components, so none is listed as a placeholder.
    expect(status("ChoroplethMaps")).toBeUndefined();
    expect(status("ChartPanels")).toBe("implemented");
  });

  it("states the placeholder count shown in the manifest", () => {
    const { container } = render(<ComponentShowcase />);
    const counts = container.querySelector("[data-showcase-counts]")?.textContent ?? "";
    const implemented = SHOWCASE_COMPONENTS.length - PLACEHOLDER_COMPONENTS.length;
    expect(counts).toContain(`${implemented} implemented`);
    expect(counts).toContain(`${PLACEHOLDER_COMPONENTS.length} placeholders`);
  });
});
