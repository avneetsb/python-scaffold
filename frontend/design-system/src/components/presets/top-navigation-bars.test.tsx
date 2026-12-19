import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TopNavigationBars } from "./top-navigation-bars";

describe("TopNavigationBars (research top-navigation-bars.md)", () => {
  it("is a labelled navigation landmark with the first section marked as current", () => {
    render(<TopNavigationBars label="Primary" />);
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(
      screen.getByRole("button", { name: "Projects" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("marks the chosen section and reports it", () => {
    const onNavigate = vi.fn();
    render(<TopNavigationBars label="Primary" onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(onNavigate).toHaveBeenLastCalledWith("reports");
    expect(screen.getByRole("button", { name: "Reports" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("says so when there are no sections", () => {
    render(<TopNavigationBars items={[]} />);
    expect(screen.getByText("No sections to show.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<TopNavigationBars label="Primary" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container topnav (min-width: 640px)");
    const root = container.querySelector("[data-topnav-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
