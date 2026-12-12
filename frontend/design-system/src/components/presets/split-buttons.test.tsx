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
});
