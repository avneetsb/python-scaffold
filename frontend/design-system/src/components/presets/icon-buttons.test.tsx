import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { IconButtons } from "./icon-buttons";

describe("IconButtons (research icon-buttons.md)", () => {
  it("the label is the accessible name of an icon-only button", () => {
    render(<IconButtons label="Close dialog" icon="×" />);
    expect(screen.getByRole("button", { name: "Close dialog" })).toBeTruthy();
  });

  it("the label is also the tooltip shown on hover and focus", () => {
    const { container } = render(<IconButtons label="Close dialog" icon="×" />);
    expect(container.querySelector("[title='Close dialog']")).toBeTruthy();
  });

  it("the tap target is at least 48 by 48 CSS pixels", () => {
    const { container } = render(<IconButtons label="Close dialog" icon="×" />);
    const wrap = container.querySelector("[title='Close dialog']") as HTMLElement;
    expect(wrap.style.minWidth).toBe("48px");
    expect(wrap.style.minHeight).toBe("48px");
  });

  it("activating the button calls onClick", () => {
    const onClick = vi.fn();
    render(<IconButtons label="Close dialog" icon="×" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("adapts to its container: the md container rule is emitted and the wrapper is an inline-size container", () => {
    const { container } = render(<IconButtons label="Close" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container icon-button (min-width: 640px)");
    const wrap = container.querySelector("[data-icon-wrap]") as HTMLElement;
    expect(wrap.style.containerType).toBe("inline-size");
  });
});
