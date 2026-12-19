import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ContextMenus } from "./context-menus";

/** Menu keyboard model for the context area: Shift+F10 opens it, arrows move between items, Escape returns focus. */
describe("ContextMenus keyboard and ARIA", () => {
  it("opens from the keyboard, focuses the first item, and returns focus to the area on Escape", () => {
    render(<ContextMenus items={["Copy", "Paste"]} />);
    const area = screen.getByLabelText("Context area");
    area.focus();
    fireEvent.keyDown(area, { key: "F10", shiftKey: true });
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(area.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement?.textContent).toBe("Copy");
    fireEvent.keyDown(area, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Paste");
    fireEvent.keyDown(area, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(area);
  });

  it("links the area to the menu it controls", () => {
    render(<ContextMenus items={["Copy"]} />);
    const area = screen.getByLabelText("Context area");
    fireEvent.contextMenu(area);
    expect(area.getAttribute("aria-controls")).toBe(screen.getByRole("menu").id);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ContextMenus label="Context area" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container context (min-width: 640px)");
    const root = container.querySelector("[data-context-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
