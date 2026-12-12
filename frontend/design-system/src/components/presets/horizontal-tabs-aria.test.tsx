import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HorizontalTabs } from "./horizontal-tabs";

/** WAI-ARIA Tabs linkage: each tab controls the one panel, and the panel is labelled by the selected tab. */
describe("HorizontalTabs ARIA linkage", () => {
  it("labels the panel by the selected tab and points every tab at the panel", () => {
    render(
      <HorizontalTabs
        tabs={[
          { id: "one", label: "One" },
          { id: "two", label: "Two" },
        ]}
      />,
    );
    const panel = screen.getByRole("tabpanel");
    const selected = screen.getByRole("tab", { name: "One" });
    expect(selected.getAttribute("aria-selected")).toBe("true");
    expect(panel.getAttribute("aria-labelledby")).toBe(selected.id);
    for (const tab of screen.getAllByRole("tab")) {
      expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    }
  });

  it("moves the panel label with the selection", () => {
    render(
      <HorizontalTabs
        tabs={[
          { id: "one", label: "One" },
          { id: "two", label: "Two" },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    const panel = screen.getByRole("tabpanel");
    expect(panel.getAttribute("aria-labelledby")).toBe(screen.getByRole("tab", { name: "Two" }).id);
    expect(panel.textContent).toBe("Two");
  });
});
