import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeroBanners } from "./hero-banners";

// Research hero-banners.md: the banner is a region named by its headline, the action is a native button that reports
// when chosen, and a blank headline is an explicit empty state. Loading and errors are announced.

describe("HeroBanners (research hero-banners.md)", () => {
  it("is a region named by its headline and reports the action when chosen", () => {
    const onAction = vi.fn();
    render(
      <HeroBanners headline="Trade smarter" callToAction="Open journal" onAction={onAction} />,
    );
    expect(screen.getByRole("region", { name: "Trade smarter" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open journal" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("changes its region name when its headline changes", () => {
    const { rerender } = render(<HeroBanners headline="First" />);
    expect(screen.getByRole("region", { name: "First" })).toBeTruthy();
    rerender(<HeroBanners headline="Second" />);
    expect(screen.getByRole("region", { name: "Second" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "First" })).toBeNull();
  });

  it("states the empty state with no action when the headline is blank", () => {
    render(<HeroBanners headline="   " />);
    expect(screen.getByText("No banner message to show.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("disables the action without reporting it", () => {
    const onAction = vi.fn();
    render(<HeroBanners disabled onAction={onAction} />);
    const button = screen.getByRole("button", { name: "Get started" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onAction).not.toHaveBeenCalled();
  });

  it("announces loading and errors instead of the banner", () => {
    const { rerender } = render(<HeroBanners loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading banner…");
    rerender(<HeroBanners error="Banner unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Banner unavailable");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<HeroBanners />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container hero-banners (min-width: 640px)");
    const root = container.querySelector("[data-hero-banners-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
