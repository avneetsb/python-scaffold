import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SplitButtons } from "./split-buttons";

describe("SplitButtons (research split-buttons.md)", () => {
  it("Escape closes the open menu", () => {
    render(<SplitButtons options={["Schedule"]} />);
    const toggle = screen.getByRole("button", { name: "More publish options" });
    fireEvent.click(toggle);
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("both halves are at least 44 CSS pixels high", () => {
    render(<SplitButtons options={["Schedule"]} />);
    for (const b of screen.getAllByRole("button")) {
      expect((b as HTMLElement).style.minHeight).toBe("44px");
    }
  });

  it("more than five menu items shows a note to consider another component", () => {
    render(<SplitButtons options={["a", "b", "c", "d", "e", "f"]} />);
    expect(screen.getByRole("note").textContent).toContain("More than 5 menu items");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SplitButtons primary="Publish" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container split-button (min-width: 640px)");
    const root = container.querySelector("[data-split-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
