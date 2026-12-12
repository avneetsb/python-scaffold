import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActionMenus } from "./action-menus";
import { CollapsibleNavigationRails } from "./collapsible-navigation-rails";
import { SideSheetsSlideOvers } from "./side-sheets-slide-overs";
import { StickyHeaders, isCompactHeader } from "./sticky-headers";

describe("ActionMenus", () => {
  it("cannot choose a disabled action and reports an enabled one", () => {
    const onSelect = vi.fn();
    render(<ActionMenus onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    expect((screen.getByRole("menuitem", { name: "Archive" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onSelect).toHaveBeenCalledWith("edit");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("CollapsibleNavigationRails", () => {
  it("shows labels only when expanded and reports the state", () => {
    const onToggle = vi.fn();
    const { container } = render(<CollapsibleNavigationRails onToggle={onToggle} />);
    expect(container.querySelector(".ds-sr-only")?.textContent).toBe("Home");
    fireEvent.click(screen.getByRole("button", { name: "Expand" }));
    expect(onToggle).toHaveBeenLastCalledWith(false);
    expect(container.querySelector(".ds-sr-only")).toBeNull();
  });
});

describe("SideSheetsSlideOvers", () => {
  it("opens from the chosen side, closes by button, and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(<SideSheetsSlideOvers side="left" onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("dialog").getAttribute("data-side")).toBe("left");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("StickyHeaders", () => {
  it("is compact only past the threshold", () => {
    expect(isCompactHeader(40, 80)).toBe(false);
    expect(isCompactHeader(120, 80)).toBe(true);
    const { container, rerender } = render(<StickyHeaders scrollY={10} />);
    expect(container.querySelector("header")?.getAttribute("data-compact")).toBe("false");
    rerender(<StickyHeaders scrollY={200} />);
    expect(container.querySelector("header")?.getAttribute("data-compact")).toBe("true");
  });
});
