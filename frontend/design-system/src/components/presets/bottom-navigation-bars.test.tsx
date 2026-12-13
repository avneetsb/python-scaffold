import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { BottomNavigationBars } from "./bottom-navigation-bars";

const ITEMS = [
  { id: "feed", label: "Feed" },
  { id: "search", label: "Search" },
];

describe("BottomNavigationBars (research bottom-navigation-bars.md)", () => {
  it("marks the destination the reader is on and moves the mark on navigation", () => {
    const onNavigate = vi.fn();
    render(<BottomNavigationBars items={ITEMS} onNavigate={onNavigate} />);
    expect(screen.getByRole("button", { name: "Feed" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(onNavigate).toHaveBeenCalledWith("search");
    expect(screen.getByRole("button", { name: "Search" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getByRole("button", { name: "Feed" }).getAttribute("aria-current")).toBeNull();
  });

  it("starts on the destination it is given", () => {
    render(<BottomNavigationBars items={ITEMS} defaultActive="search" />);
    expect(screen.getByRole("button", { name: "Search" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("is a named navigation landmark", () => {
    render(<BottomNavigationBars items={ITEMS} label="Main" />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
  });

  it("says so when there are no destinations, and announces loading and errors", () => {
    const { rerender } = render(<BottomNavigationBars items={[]} />);
    expect(screen.getByText("No destinations.")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<BottomNavigationBars loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading destinations…");
    rerender(<BottomNavigationBars error="Tabs unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Tabs unavailable");
  });

  it("disables every destination when disabled", () => {
    render(<BottomNavigationBars items={ITEMS} disabled />);
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<BottomNavigationBars items={ITEMS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container bottomnav (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-bottom-nav-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
