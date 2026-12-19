import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { BottomSheets } from "./bottom-sheets";

describe("BottomSheets (research bottom-sheets.md)", () => {
  it("opens from the bottom, reports the state, and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(<BottomSheets onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getByRole("dialog", { name: "Options" }).getAttribute("data-edge")).toBe(
      "bottom",
    );
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Options");
  });

  it("moves focus to the Close control and wraps Tab inside the sheet", () => {
    render(
      <BottomSheets defaultOpen>
        <button type="button">Reset</button>
      </BottomSheets>,
    );
    const sheet = screen.getByRole("dialog");
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
    screen.getByRole("button", { name: "Reset" }).focus();
    fireEvent.keyDown(sheet, { key: "Tab" });
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Close");
  });

  it("shows a sentence instead of content when there is none", () => {
    render(<BottomSheets defaultOpen>{null}</BottomSheets>);
    expect(screen.getByText("Nothing to show yet.")).toBeTruthy();
  });

  it("announces loading and error in the sheet, and disables the trigger", () => {
    const { rerender } = render(<BottomSheets defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<BottomSheets defaultOpen error="Options unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Options unavailable");
    rerender(<BottomSheets disabled />);
    expect((screen.getByRole("button", { name: "Options" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<BottomSheets />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container bottomsheets (min-width: 640px)");
    const root = container.querySelector("[data-bottom-sheets-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
