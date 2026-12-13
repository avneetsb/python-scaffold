import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VerticalDividers } from "./vertical-dividers";

// Research vertical-dividers.md: a labelled divider is a vertical separator with a name; an unlabelled one is
// decorative and hidden from assistive technology.

describe("VerticalDividers (research vertical-dividers.md)", () => {
  it("is a vertical separator named by its label", () => {
    render(<VerticalDividers label="Assets" />);
    const separator = screen.getByRole("separator", { name: "Assets" });
    expect(separator.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("changes its name when its label changes", () => {
    const { rerender } = render(<VerticalDividers label="Left" />);
    expect(screen.getByRole("separator", { name: "Left" })).toBeTruthy();
    rerender(<VerticalDividers label="Right" />);
    expect(screen.getByRole("separator", { name: "Right" })).toBeTruthy();
    expect(screen.queryByRole("separator", { name: "Left" })).toBeNull();
  });

  it("is decorative and not exposed as a separator when there is no label", () => {
    const { container } = render(<VerticalDividers />);
    expect(screen.queryByRole("separator")).toBeNull();
    const rule = container.querySelector("[data-vdivider]");
    expect(rule?.getAttribute("aria-hidden")).toBe("true");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<VerticalDividers label="Assets" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container vertical-dividers (min-width: 640px)");
    const root = container.querySelector("[data-vertical-dividers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
