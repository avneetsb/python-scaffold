import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { SideSheetsSlideOvers } from "./side-sheets-slide-overs";

describe("SideSheetsSlideOvers (research side-sheets-slide-overs.md)", () => {
  it("opens from the chosen side, reports the state, and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(<SideSheetsSlideOvers side="left" onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("dialog", { name: "Details" }).getAttribute("data-side")).toBe("left");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Details");
  });

  it("moves focus to the Close control when it opens and closes from that control", () => {
    const onOpenChange = vi.fn();
    render(<SideSheetsSlideOvers onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("shows a sentence instead of content when there is none", () => {
    render(<SideSheetsSlideOvers defaultOpen>{null}</SideSheetsSlideOvers>);
    expect(screen.getByText("Nothing to show yet.")).toBeTruthy();
  });

  it("announces loading and error in the panel, and disables the trigger", () => {
    const { rerender } = render(<SideSheetsSlideOvers defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<SideSheetsSlideOvers defaultOpen error="Details unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Details unavailable");
    rerender(<SideSheetsSlideOvers disabled />);
    expect((screen.getByRole("button", { name: "Details" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SideSheetsSlideOvers />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container sidesheets (min-width: 640px)");
    const root = container.querySelector("[data-side-sheets-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
