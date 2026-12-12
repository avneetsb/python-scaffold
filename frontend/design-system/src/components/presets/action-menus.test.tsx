import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActionMenus } from "./action-menus";

describe("ActionMenus (research action-menus.md)", () => {
  it("opens to a menu of actions, and a disabled action is shown but cannot be chosen", () => {
    const onSelect = vi.fn();
    render(<ActionMenus label="More actions" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    const archive = screen.getByRole("menuitem", { name: "Archive" }) as HTMLButtonElement;
    expect(archive.disabled).toBe(true);
    fireEvent.click(archive);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("reports the id of the chosen action", () => {
    const onSelect = vi.fn();
    render(<ActionMenus label="More actions" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect(onSelect).toHaveBeenLastCalledWith("edit");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ActionMenus label="More actions" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container action (min-width: 640px)");
    const root = container.querySelector("[data-action-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
