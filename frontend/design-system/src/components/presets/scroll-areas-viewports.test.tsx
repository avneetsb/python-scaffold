import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ScrollAreasViewports, scrollPercent } from "./scroll-areas-viewports";

describe("ScrollAreasViewports (research scroll-areas-viewports.md)", () => {
  it("is the share of scrollable distance covered, clamped to 0 to 100", () => {
    expect(scrollPercent(50, 300, 100)).toBe(25);
    expect(scrollPercent(999, 300, 100)).toBe(100);
    expect(scrollPercent(10, 80, 100)).toBe(0);
  });

  it("is a named, keyboard-focusable region of the stated height", () => {
    render(<ScrollAreasViewports height={120} />);
    const region = screen.getByRole("region", { name: "Scrollable content" });
    expect(region.getAttribute("tabindex")).toBe("0");
    expect((region as HTMLElement).style.height).toBe("120px");
  });

  it("reports how far the reader has scrolled as the region moves", () => {
    const onScrollProgress = vi.fn();
    const { container } = render(<ScrollAreasViewports onScrollProgress={onScrollProgress} />);
    const region = screen.getByRole("region", { name: "Scrollable content" });
    Object.defineProperty(region, "scrollHeight", { value: 1000, configurable: true });
    Object.defineProperty(region, "clientHeight", { value: 200, configurable: true });
    Object.defineProperty(region, "scrollTop", { value: 400, configurable: true });
    fireEvent.scroll(region);
    expect(onScrollProgress).toHaveBeenLastCalledWith(50);
    expect(screen.getByText("Scrolled 50%")).toBeTruthy();
    expect(container.querySelector("[data-progress]")?.getAttribute("data-progress")).toBe("50");
  });

  it("says so when there is nothing to scroll and announces loading and errors", () => {
    const { rerender } = render(<ScrollAreasViewports rows={0} />);
    expect(screen.getByText("Nothing to scroll.")).toBeTruthy();
    rerender(<ScrollAreasViewports loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading rows");
    rerender(<ScrollAreasViewports error="Rows unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Rows unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ScrollAreasViewports />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container scrollarea (min-width: 640px)");
    const root = container.querySelector("[data-scroll-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
