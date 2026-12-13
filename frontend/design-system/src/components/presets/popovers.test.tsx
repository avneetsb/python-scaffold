import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Popovers } from "./popovers";

describe("Popovers (research popovers.md)", () => {
  it("opens from the trigger, reports the state, and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(<Popovers onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Show details" });
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("names the panel by its trigger and shows the children it is given", () => {
    render(
      <Popovers trigger="Fees" defaultOpen>
        Charged per trade.
      </Popovers>,
    );
    const panel = screen.getByRole("dialog", { name: "Fees" });
    expect(panel.textContent).toContain("Charged per trade.");
  });

  it("places the panel below the trigger by default", () => {
    render(<Popovers defaultOpen />);
    expect(screen.getByRole("dialog").getAttribute("data-side")).toBe("bottom");
  });

  it("shows a sentence instead of content when there is none", () => {
    render(<Popovers defaultOpen>{null}</Popovers>);
    expect(screen.getByText("Nothing to show yet.")).toBeTruthy();
  });

  it("announces loading and error in the panel, and disables the trigger", () => {
    const { rerender } = render(<Popovers defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<Popovers defaultOpen error="Details unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Details unavailable");
    rerender(<Popovers disabled />);
    expect(
      (screen.getByRole("button", { name: "Show details" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Popovers />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container popovers (min-width: 640px)");
    const root = container.querySelector("[data-popovers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
