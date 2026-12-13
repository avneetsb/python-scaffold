import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { RichTooltips } from "./rich-tooltips";

describe("RichTooltips (research rich-tooltips.md)", () => {
  it("opens with its title and body on focus and closes on Escape", () => {
    render(<RichTooltips title="Retention" body="Kept for 90 days." />);
    fireEvent.focus(screen.getByText("About retention"));
    const tip = screen.getByRole("tooltip");
    expect(tip.textContent).toContain("Retention");
    expect(tip.textContent).toContain("Kept for 90 days.");
    fireEvent.keyDown(screen.getByText("About retention"), { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("describes the trigger with the tooltip while it is shown", () => {
    render(<RichTooltips title="Retention" body="Kept for 90 days." />);
    const trigger = screen.getByText("About retention");
    fireEvent.focus(trigger);
    expect(trigger.getAttribute("aria-describedby")).toBe(screen.getByRole("tooltip").id);
  });

  it("opens on hover and stays open while the pointer moves onto it", () => {
    render(<RichTooltips title="Retention" body="Kept for 90 days." />);
    const trigger = screen.getByText("About retention");
    fireEvent.mouseEnter(trigger);
    const tip = screen.getByRole("tooltip");
    fireEvent.mouseOut(trigger, { relatedTarget: tip });
    expect(screen.getByRole("tooltip")).toBeTruthy();
  });

  it("shows nothing when the title and body are both empty", () => {
    render(<RichTooltips title="" body="" />);
    fireEvent.focus(screen.getByText("About retention"));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("is not focusable and shows nothing when disabled", () => {
    render(<RichTooltips disabled />);
    const trigger = screen.getByText("About retention");
    expect(trigger.getAttribute("tabindex")).toBe("-1");
    fireEvent.focus(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows the loading and error text in place of the title and body", () => {
    const { rerender } = render(<RichTooltips loading />);
    fireEvent.focus(screen.getByText("About retention"));
    expect(screen.getByRole("tooltip").textContent).toBe("Loading…");
    rerender(<RichTooltips error="Definition unavailable" />);
    fireEvent.focus(screen.getByText("About retention"));
    expect(screen.getByRole("tooltip").textContent).toBe("Definition unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RichTooltips />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container richtooltips (min-width: 640px)");
    const root = container.querySelector("[data-rich-tooltips-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
