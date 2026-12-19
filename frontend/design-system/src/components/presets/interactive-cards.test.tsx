import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { InteractiveCards, isActivationKey } from "./interactive-cards";

describe("InteractiveCards (research interactive-cards.md)", () => {
  it("is one button named by its title, activated by click, Enter and Space", () => {
    const onActivate = vi.fn();
    render(<InteractiveCards title="Invoice 42" onActivate={onActivate} />);
    const card = screen.getByRole("button", { name: "Invoice 42" });
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    fireEvent.keyDown(card, { key: " " });
    expect(onActivate).toHaveBeenCalledTimes(3);
  });

  it("ignores every key other than Enter and Space", () => {
    const onActivate = vi.fn();
    render(<InteractiveCards onActivate={onActivate} />);
    fireEvent.keyDown(screen.getByRole("button"), { key: "a" });
    expect(onActivate).not.toHaveBeenCalled();
    expect(isActivationKey("Enter")).toBe(true);
    expect(isActivationKey(" ")).toBe(true);
    expect(isActivationKey("a")).toBe(false);
  });

  it("is removed from the tab order and does not activate when disabled", () => {
    const onActivate = vi.fn();
    render(<InteractiveCards title="Locked" disabled={true} onActivate={onActivate} />);
    const card = screen.getByRole("button", { name: "Locked" });
    expect(card.getAttribute("aria-disabled")).toBe("true");
    expect(card.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("states that there is no summary when the summary is empty", () => {
    render(<InteractiveCards summary="" />);
    expect(screen.getByText("No summary yet.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<InteractiveCards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container interactive (min-width: 640px)");
    expect(style).toContain(":focus-visible");
    const root = container.querySelector("[data-interactive-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
