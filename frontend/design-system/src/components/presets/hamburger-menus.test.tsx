import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HamburgerMenus } from "./hamburger-menus";

describe("HamburgerMenus (research hamburger-menus.md)", () => {
  it("shows the links when the button is pressed and reports the state", () => {
    const onToggle = vi.fn();
    render(<HamburgerMenus items={["Home", "Contact"]} onToggle={onToggle} />);
    const button = screen.getByRole("button", { name: "Menu" });
    expect(screen.queryByRole("button", { name: "Contact" })).toBeNull();
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Contact" })).toBeTruthy();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("links the button to the list only while the list is shown", () => {
    render(<HamburgerMenus items={["Home"]} />);
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button.getAttribute("aria-controls")).toBeNull();
    fireEvent.click(button);
    const list = screen.getByRole("list");
    expect(button.getAttribute("aria-controls")).toBe(list.id);
  });

  it("closes on Escape and returns focus to the button", () => {
    render(<HamburgerMenus items={["Home"]} />);
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole("navigation", { name: "Site" }), { key: "Escape" });
    expect(screen.queryByRole("list")).toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("reports the chosen link and closes the list", () => {
    const onSelect = vi.fn();
    render(<HamburgerMenus items={["Home", "About"]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    fireEvent.click(screen.getByRole("button", { name: "About" }));
    expect(onSelect).toHaveBeenCalledWith("About");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("says so when there are no links, and announces loading and errors while open", () => {
    const { rerender } = render(<HamburgerMenus items={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByText("No links to show.")).toBeTruthy();
    rerender(<HamburgerMenus items={[]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading links…");
    rerender(<HamburgerMenus items={[]} error="Links unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Links unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<HamburgerMenus />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container hamburger (min-width: 640px)");
    const root = container.querySelector("[data-hamburger-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
