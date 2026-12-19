import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActionLists } from "./action-lists";
import { InlineTextLinks, linkAttributes } from "./inline-text-links";
import { InteractiveCards, isActivationKey } from "./interactive-cards";
import { Lightboxes } from "./lightboxes";

describe("ActionLists", () => {
  it("runs an enabled action and cannot run a disabled one", () => {
    const onRun = vi.fn();
    render(<ActionLists onRun={onRun} />);
    expect((screen.getByRole("button", { name: "Move" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Rename" }));
    expect(onRun).toHaveBeenCalledWith("rename");
  });
});

describe("linkAttributes and InlineTextLinks", () => {
  it("marks external links to open safely in a new tab", () => {
    expect(linkAttributes("https://x.test", true)).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(linkAttributes("/docs", false)).toEqual({});
    render(<InlineTextLinks href="https://x.test" external />);
    expect(screen.getByRole("link").getAttribute("rel")).toBe("noopener noreferrer");
  });
});

describe("isActivationKey and InteractiveCards", () => {
  it("activates on Enter or Space only", () => {
    expect(isActivationKey("Enter")).toBe(true);
    expect(isActivationKey(" ")).toBe(true);
    expect(isActivationKey("a")).toBe(false);
  });

  it("activates on click and on the keyboard", () => {
    const onActivate = vi.fn();
    render(<InteractiveCards onActivate={onActivate} />);
    const card = screen.getByRole("button", { name: "Quarterly report" });
    fireEvent.click(card);
    fireEvent.keyDown(card, { key: "Enter" });
    expect(onActivate).toHaveBeenCalledTimes(2);
  });
});

describe("Lightboxes", () => {
  it("opens, steps through images with wrapping, and closes on Escape", () => {
    const onClose = vi.fn();
    render(<Lightboxes onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    const dialog = screen.getByRole("dialog", { name: "Gallery" });
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo two");
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo one");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
