import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StickyFooters, isFooterVisible } from "./sticky-footers";

describe("StickyFooters (research sticky-footers.md)", () => {
  it("is visible only past the threshold", () => {
    expect(isFooterVisible(10, 40)).toBe(false);
    expect(isFooterVisible(90, 40)).toBe(true);
  });

  it("appears once the reader has scrolled past the threshold", () => {
    const { container, rerender } = render(<StickyFooters scrollY={10} />);
    expect(container.querySelector("footer")).toBeNull();
    rerender(<StickyFooters scrollY={90} />);
    expect(screen.getByRole("contentinfo").textContent).toBe("Saved just now");
  });

  it("appears when the reader's own region scrolls past the threshold", () => {
    render(<StickyFooters />);
    expect(screen.queryByRole("contentinfo")).toBeNull();
    const region = screen.getByRole("region", { name: "Page content" });
    Object.defineProperty(region, "scrollTop", { value: 120, configurable: true });
    fireEvent.scroll(region);
    expect(screen.getByRole("contentinfo").textContent).toBe("Saved just now");
  });

  it("says there is nothing to save when the text is empty", () => {
    render(<StickyFooters text="  " scrollY={100} />);
    expect(screen.getByRole("contentinfo").textContent).toBe("Nothing to save");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<StickyFooters />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container sticky-footer (min-width: 640px)");
    const root = container.querySelector("[data-sticky-footer-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
