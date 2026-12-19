import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BottomNavigationBars } from "./bottom-navigation-bars";
import { NavigationDrawers } from "./navigation-drawers";
import { TopNavigationBars } from "./top-navigation-bars";

/** State matrix: navigation with nothing to show says so, instead of rendering an empty landmark. */
describe("navigation empty states", () => {
  it("says so when an open drawer has no destinations", () => {
    render(<NavigationDrawers items={[]} defaultOpen />);
    expect(screen.getByText("No destinations.")).toBeTruthy();
  });

  it("says so when the top bar has no sections", () => {
    render(<TopNavigationBars items={[]} label="Primary" />);
    expect(screen.getByText("No sections to show.")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("says so when the bottom bar has no destinations", () => {
    render(<BottomNavigationBars items={[]} />);
    expect(screen.getByText("No destinations.")).toBeTruthy();
  });

  it("marks the current top-bar section", () => {
    render(<TopNavigationBars items={[{ id: "a", label: "Alpha" }]} />);
    expect(screen.getByRole("button", { name: "Alpha" }).getAttribute("aria-current")).toBe("page");
  });
});
