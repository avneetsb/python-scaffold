import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SegmentedControls } from "./segmented-controls";

const OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function checked(name: string): string | null {
  return screen.getByRole("radio", { name }).getAttribute("aria-checked");
}

describe("SegmentedControls (research segmented-controls.md)", () => {
  it("selects a segment on click and reports the value", () => {
    const onChange = vi.fn();
    render(<SegmentedControls options={OPTIONS} onChange={onChange} />);
    expect(checked("Day")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "Week" }));
    expect(onChange).toHaveBeenLastCalledWith("week");
    expect(checked("Week")).toBe("true");
    expect(checked("Day")).toBe("false");
  });

  it("moves and selects with the arrow keys, wrapping, and moves focus with the selection", () => {
    const onChange = vi.fn();
    render(<SegmentedControls options={OPTIONS} onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("radio", { name: "Day" }), { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("month");
    expect(document.activeElement?.textContent).toBe("Month");
    fireEvent.keyDown(screen.getByRole("radio", { name: "Month" }), { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith("day");
  });

  it("keeps only the selected segment in the tab order", () => {
    render(<SegmentedControls options={OPTIONS} defaultValue="week" />);
    expect(screen.getByRole("radio", { name: "Week" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("radio", { name: "Day" }).getAttribute("tabindex")).toBe("-1");
  });

  it("disables every segment when disabled", () => {
    render(<SegmentedControls options={OPTIONS} disabled />);
    for (const segment of screen.getAllByRole("radio")) {
      expect((segment as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it("says so when there are no options, and announces loading", () => {
    const { rerender } = render(<SegmentedControls options={[]} />);
    expect(screen.getByText("No options available.")).toBeTruthy();
    rerender(<SegmentedControls options={OPTIONS} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading options…");
  });

  it("adapts to its container: the md rule fills the width and the root is an inline-size container", () => {
    const { container } = render(<SegmentedControls options={OPTIONS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container segmented (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-segmented-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
