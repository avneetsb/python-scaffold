import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StickyHeaders, isCompactHeader } from "./sticky-headers";

describe("StickyHeaders (research sticky-headers.md)", () => {
  it("is compact only past the threshold", () => {
    expect(isCompactHeader(40, 80)).toBe(false);
    expect(isCompactHeader(120, 80)).toBe(true);
    expect(isCompactHeader(Number.NaN, 80)).toBe(false);
  });

  it("is a header that sticks to the top of its named region", () => {
    const { container } = render(<StickyHeaders title="Dashboard" />);
    expect(screen.getByRole("region", { name: "Dashboard content" })).toBeTruthy();
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("position: sticky; top: 0;");
    expect(container.querySelector("header")).not.toBeNull();
  });

  it("shrinks when the scroll position passes the threshold, and follows the region's own scroll", () => {
    const { container, rerender } = render(<StickyHeaders scrollY={10} />);
    expect(container.querySelector("header")?.getAttribute("data-compact")).toBe("false");
    rerender(<StickyHeaders scrollY={200} />);
    expect(container.querySelector("header")?.getAttribute("data-compact")).toBe("true");
    rerender(<StickyHeaders />);
    const region = screen.getByRole("region", { name: "Dashboard content" });
    Object.defineProperty(region, "scrollTop", { value: 300, configurable: true });
    fireEvent.scroll(region);
    expect(container.querySelector("header")?.getAttribute("data-compact")).toBe("true");
  });

  it("says so when there is nothing below the header", () => {
    render(<StickyHeaders rows={0} />);
    expect(screen.getByText("Nothing below this header.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<StickyHeaders />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container sticky-header (min-width: 640px)");
    const root = container.querySelector("[data-sticky-header-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
