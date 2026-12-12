import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AnchorLinks } from "./anchor-links";
import { DropdownMenus } from "./dropdown-menus";
import { HamburgerMenus } from "./hamburger-menus";
import { NavigationDrawers } from "./navigation-drawers";
import { ScrollableTabs } from "./scrollable-tabs";

describe("DropdownMenus", () => {
  it("opens, reports the chosen item, and closes", () => {
    const onSelect = vi.fn();
    render(<DropdownMenus onSelect={onSelect} />);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).toHaveBeenCalledWith("Duplicate");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on Escape", () => {
    render(<DropdownMenus />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("HamburgerMenus", () => {
  it("toggles its links and reports the state", () => {
    const onToggle = vi.fn();
    render(<HamburgerMenus onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("About")).toBeInTheDocument();
  });
});

describe("NavigationDrawers", () => {
  it("opens and closes, reporting the state, and Escape closes it", () => {
    const onOpenChange = vi.fn();
    render(<NavigationDrawers onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("button", { name: "Close navigation" }), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});

describe("AnchorLinks", () => {
  it("marks the link for the section in view", () => {
    render(<AnchorLinks activeId="details" />);
    expect(screen.getByRole("link", { name: "Details" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBeNull();
  });
});

describe("ScrollableTabs", () => {
  it("keeps the tested selection behaviour", () => {
    const onChange = vi.fn();
    render(
      <ScrollableTabs
        tabs={[
          { id: "a", label: "A" },
          { id: "b", label: "B" },
        ]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "B" }));
    expect(onChange).toHaveBeenLastCalledWith("b");
  });
});
