import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HamburgerMenus } from "./hamburger-menus";
import { SplitButtons } from "./split-buttons";

/** State matrix: a control with nothing to offer does not show an empty menu; a populated one reports each choice. */
describe("split button and hamburger menu states", () => {
  it("shows no menu toggle when there are no alternatives", () => {
    render(<SplitButtons options={[]} />);
    expect(screen.queryByRole("button", { name: "More publish options" })).toBeNull();
    expect(screen.getByRole("button", { name: "Publish" })).toBeTruthy();
  });

  it("reports the alternative chosen from the menu", () => {
    const onChoose = vi.fn();
    render(<SplitButtons options={["Schedule"]} onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "More publish options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Schedule" }));
    expect(onChoose).toHaveBeenCalledWith("Schedule");
  });

  it("says so when opened with no links", () => {
    render(<HamburgerMenus items={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByText("No links to show.")).toBeTruthy();
  });

  it("lists the links when opened with some", () => {
    render(<HamburgerMenus items={["Home"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByText("Home")).toBeTruthy();
  });
});
