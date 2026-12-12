import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DockedToolbars } from "./docked-toolbars";

describe("DockedToolbars (research docked-toolbars.md)", () => {
  it("is a named toolbar docked to the top edge by default", () => {
    const { container } = render(<DockedToolbars />);
    expect(screen.getByRole("toolbar", { name: "Formatting" })).toBeTruthy();
    expect(container.querySelector("[data-dock-root]")?.getAttribute("data-edge")).toBe("top");
  });

  it("docks to the bottom edge when asked", () => {
    const { container } = render(<DockedToolbars edge="bottom" />);
    expect(container.querySelector("[data-dock-root]")?.getAttribute("data-edge")).toBe("bottom");
  });

  it("moves focus with Left and Right and wraps from the last tool to the first", () => {
    render(<DockedToolbars />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Bold" }), { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: "Link" }).getAttribute("tabindex")).toBe("0");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Link" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Link" }), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Bold" }).getAttribute("tabindex")).toBe("0");
  });

  it("reports the tool activated", () => {
    const onActivate = vi.fn();
    render(<DockedToolbars onActivate={onActivate} />);
    fireEvent.click(screen.getByRole("button", { name: "Italic" }));
    expect(onActivate).toHaveBeenCalledWith("Italic");
  });

  it("disables every tool when disabled", () => {
    render(<DockedToolbars disabled />);
    expect((screen.getByRole("button", { name: "Bold" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("says so when there are no tools", () => {
    render(<DockedToolbars tools={[]} />);
    expect(screen.getByText("No tools available.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DockedToolbars />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container docked (min-width: 640px)");
    const root = container.querySelector("[data-dock-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
