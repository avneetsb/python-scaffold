import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dividers } from "./dividers";

// Research dividers.md: a labelled divider is a named separator; a blank label draws a plain rule with no text.

describe("Dividers (research dividers.md)", () => {
  it("is a separator named by its label, with the label set into the line", () => {
    render(<Dividers label="Summary" />);
    const separator = screen.getByRole("separator", { name: "Summary" });
    expect(separator.textContent).toBe("Summary");
  });

  it("changes its name when its label changes", () => {
    const { rerender } = render(<Dividers label="Income" />);
    expect(screen.getByRole("separator", { name: "Income" })).toBeTruthy();
    rerender(<Dividers label="Expenses" />);
    expect(screen.getByRole("separator", { name: "Expenses" })).toBeTruthy();
    expect(screen.queryByRole("separator", { name: "Income" })).toBeNull();
  });

  it("draws a plain rule with no text when there is no label", () => {
    const { container } = render(<Dividers />);
    expect(screen.getByRole("separator")).toBeTruthy();
    expect(screen.getByRole("separator").tagName).toBe("HR");
    expect(container.querySelector("[data-divider-text]")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Dividers label="Summary" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container dividers (min-width: 640px)");
    const root = container.querySelector("[data-dividers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
