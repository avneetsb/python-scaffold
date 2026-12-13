import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Tooltips } from "./tooltips";

describe("Tooltips (research tooltips.md)", () => {
  it("shows on focus, hides on blur, and describes the trigger with the tooltip", () => {
    render(<Tooltips text="Saves the draft" />);
    const trigger = screen.getByText("Hover or focus me");
    fireEvent.focus(trigger);
    const tip = screen.getByRole("tooltip");
    expect(tip.textContent).toBe("Saves the draft");
    expect(trigger.getAttribute("aria-describedby")).toBe(tip.id);
    fireEvent.blur(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
  });

  it("shows on hover and dismisses on Escape", () => {
    render(<Tooltips text="Saves the draft" />);
    const trigger = screen.getByText("Hover or focus me");
    fireEvent.mouseEnter(trigger);
    expect(screen.getByRole("tooltip").textContent).toBe("Saves the draft");
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("stays open while the pointer moves onto the tooltip, and closes when it leaves both", () => {
    render(<Tooltips text="Saves the draft" />);
    const trigger = screen.getByText("Hover or focus me");
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    fireEvent.mouseOut(trigger, { relatedTarget: tip });
    expect(screen.getByRole("tooltip")).toBeTruthy();
    fireEvent.mouseOut(tip, { relatedTarget: document.body });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("is reachable by keyboard when enabled", () => {
    render(<Tooltips text="Saves the draft" />);
    const trigger = screen.getByText("Hover or focus me");
    expect(trigger.getAttribute("tabindex")).toBe("0");
  });

  it("shows no tooltip when the text is empty", () => {
    render(<Tooltips text="" />);
    fireEvent.focus(screen.getByText("Hover or focus me"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("is not focusable and shows nothing when disabled, and shows an error in place of the text", () => {
    const { rerender } = render(<Tooltips disabled />);
    const trigger = screen.getByText("Hover or focus me");
    expect(trigger.getAttribute("tabindex")).toBe("-1");
    expect(trigger.getAttribute("aria-disabled")).toBe("true");
    fireEvent.focus(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();
    rerender(<Tooltips error="Preview unavailable" />);
    fireEvent.focus(screen.getByText("Hover or focus me"));
    const tip = screen.getByRole("tooltip");
    expect(tip.textContent).toBe("Preview unavailable");
    expect(tip.getAttribute("data-state")).toBe("error");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Tooltips />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container tooltips (min-width: 640px)");
    const root = container.querySelector("[data-tooltips-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
