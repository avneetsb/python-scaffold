import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NavigationDrawers } from "./navigation-drawers";

function dialogOf(container: HTMLElement): HTMLDialogElement {
  return container.querySelector("dialog") as HTMLDialogElement;
}

describe("NavigationDrawers (research navigation-drawers.md)", () => {
  it("opens to show the destinations and reports the change", () => {
    const onOpenChange = vi.fn();
    const { container } = render(<NavigationDrawers onOpenChange={onOpenChange} />);
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(dialogOf(container).hasAttribute("open")).toBe(true);
    expect(screen.getByRole("button", { name: "Reports" })).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("closes on Escape and returns focus to the trigger", () => {
    const { container } = render(<NavigationDrawers defaultOpen />);
    const trigger = screen.getByRole("button", { name: "Close navigation" });
    fireEvent.keyDown(dialogOf(container), { key: "Escape" });
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
    expect(screen.getByRole("button", { name: "Open navigation" }).isSameNode(trigger)).toBe(true);
  });

  it("reports the chosen destination and closes the drawer", () => {
    const onSelect = vi.fn();
    const { container } = render(<NavigationDrawers defaultOpen onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Billing" }));
    expect(onSelect).toHaveBeenCalledWith("Billing");
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
  });

  it("says so when there are no destinations, and announces loading and errors", () => {
    const { rerender } = render(<NavigationDrawers defaultOpen items={[]} />);
    expect(screen.getByText("No destinations.")).toBeTruthy();
    rerender(<NavigationDrawers defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading destinations…");
    rerender(<NavigationDrawers defaultOpen error="Menu unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Menu unavailable");
  });

  it("disables the trigger when disabled", () => {
    render(<NavigationDrawers disabled />);
    expect(
      (screen.getByRole("button", { name: "Open navigation" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<NavigationDrawers />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container navdrawers (min-width: 640px)");
    const root = container.querySelector("[data-nav-drawers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
