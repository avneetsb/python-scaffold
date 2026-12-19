import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SplitPanes, clampSplit, splitForKey } from "./split-panes";

function divider(): HTMLElement {
  return screen.getByRole("separator", { name: "Divider" });
}

describe("SplitPanes (research split-panes.md)", () => {
  it("never lets either side drop below its minimum", () => {
    expect(clampSplit(2, 10)).toBe(10);
    expect(clampSplit(97, 10)).toBe(90);
    expect(clampSplit(Number.NaN, 10)).toBe(50);
  });

  it("maps arrow, Home and End keys as the window splitter pattern does", () => {
    expect(splitForKey(40, "ArrowRight", 10)).toBe(45);
    expect(splitForKey(12, "ArrowLeft", 10)).toBe(10);
    expect(splitForKey(40, "Home", 10)).toBe(10);
    expect(splitForKey(40, "End", 10)).toBe(90);
    expect(splitForKey(40, "a", 10)).toBe(40);
  });

  it("exposes the divider as a separator with its value and limits", () => {
    render(<SplitPanes initial={40} minPercent={10} />);
    const sep = divider();
    expect(sep.getAttribute("aria-valuenow")).toBe("40");
    expect(sep.getAttribute("aria-valuemin")).toBe("10");
    expect(sep.getAttribute("aria-valuemax")).toBe("90");
    expect(sep.getAttribute("aria-orientation")).toBe("vertical");
  });

  it("moves the divider with the keyboard and reports each position", () => {
    const onMove = vi.fn();
    const { container } = render(<SplitPanes initial={40} minPercent={10} onMove={onMove} />);
    fireEvent.keyDown(divider(), { key: "ArrowRight" });
    expect(divider().getAttribute("aria-valuenow")).toBe("45");
    expect(onMove).toHaveBeenLastCalledWith(45);
    fireEvent.keyDown(divider(), { key: "Home" });
    expect(onMove).toHaveBeenLastCalledWith(10);
    expect(container.querySelector("[data-split]")?.getAttribute("data-split")).toBe("10");
  });

  it("moves the divider with the buttons for pointer users", () => {
    render(<SplitPanes initial={40} minPercent={10} />);
    fireEvent.click(screen.getByRole("button", { name: "Move divider left" }));
    expect(divider().getAttribute("aria-valuenow")).toBe("35");
  });

  it("ignores keys and buttons when disabled and takes the divider out of the tab order", () => {
    const onMove = vi.fn();
    render(<SplitPanes disabled onMove={onMove} />);
    expect(divider().getAttribute("tabindex")).toBe("-1");
    fireEvent.keyDown(divider(), { key: "ArrowRight" });
    expect(
      (screen.getByRole("button", { name: "Move divider right" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(onMove).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SplitPanes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container split (min-width: 640px)");
    const root = container.querySelector("[data-split-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
