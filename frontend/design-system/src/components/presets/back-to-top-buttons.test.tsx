import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BackToTopButtons, shouldShowBackToTop } from "./back-to-top-buttons";

describe("BackToTopButtons (research back-to-top-buttons.md)", () => {
  it("shows only after the reader has scrolled past the threshold", () => {
    expect(shouldShowBackToTop(100, 300)).toBe(false);
    expect(shouldShowBackToTop(301, 300)).toBe(true);
    expect(shouldShowBackToTop(Number.NaN, 300)).toBe(false);
    const { rerender } = render(<BackToTopButtons scrollY={10} />);
    expect(screen.queryByRole("button", { name: "Back to top" })).toBeNull();
    rerender(<BackToTopButtons scrollY={500} />);
    expect(screen.getByRole("button", { name: "Back to top" })).toBeTruthy();
  });

  it("scrolls to the top smoothly and reports the jump", () => {
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo;
    const onTop = vi.fn();
    render(<BackToTopButtons threshold={300} scrollY={400} onTop={onTop} />);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(onTop).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Back to top" }).getAttribute("data-jumps")).toBe(
      "1",
    );
  });

  it("jumps without animation when the reader prefers reduced motion", () => {
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo;
    window.matchMedia = vi
      .fn()
      .mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    render(<BackToTopButtons scrollY={400} />);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it("adapts to its container: the md rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<BackToTopButtons scrollY={400} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container backtotop (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-back-to-top-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
