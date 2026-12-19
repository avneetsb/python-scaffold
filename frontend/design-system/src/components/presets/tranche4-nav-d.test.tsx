import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BottomNavigationBars } from "./bottom-navigation-bars";
import { ContextMenus } from "./context-menus";
import { MegaMenus } from "./mega-menus";
import { TopNavigationBars } from "./top-navigation-bars";

describe("TopNavigationBars", () => {
  it("marks the current section and reports navigation", () => {
    const onNavigate = vi.fn();
    render(<TopNavigationBars onNavigate={onNavigate} />);
    expect(screen.getByRole("button", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(onNavigate).toHaveBeenLastCalledWith("reports");
    expect(screen.getByRole("button", { name: "Reports" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });
});

describe("BottomNavigationBars", () => {
  it("marks the active destination as pressed", () => {
    render(<BottomNavigationBars />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByRole("button", { name: "Search" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Feed" }).getAttribute("aria-pressed")).toBe("false");
  });
});

describe("ContextMenus", () => {
  it("opens on secondary click, reports the choice, and closes", () => {
    const onSelect = vi.fn();
    render(<ContextMenus onSelect={onSelect} />);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.contextMenu(screen.getByLabelText("Context area"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Paste" }));
    expect(onSelect).toHaveBeenCalledWith("Paste");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("MegaMenus", () => {
  it("opens one group at a time and toggles it closed", () => {
    render(<MegaMenus />);
    fireEvent.click(screen.getByRole("button", { name: "Products" }));
    expect(screen.getByText("Forms")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resources" }));
    expect(screen.queryByText("Forms")).toBeNull();
    expect(screen.getByText("Docs")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Resources" }));
    expect(screen.queryByText("Docs")).toBeNull();
  });
});
