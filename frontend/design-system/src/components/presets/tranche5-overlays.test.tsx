import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ConfirmationDialogs } from "./confirmation-dialogs";
import { Modals } from "./modals";
import { ProgressBars, clampProgress } from "./progress-bars";
import { ToastNotifications } from "./toast-notifications";
import { Tooltips } from "./tooltips";

describe("Modals", () => {
  it("opens, closes by Escape, and reports the state", () => {
    const onOpenChange = vi.fn();
    render(<Modals onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Open Dialog" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ConfirmationDialogs", () => {
  it("reports confirm as true and cancel as false", () => {
    const onResult = vi.fn();
    render(<ConfirmationDialogs onResult={onResult} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onResult).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onResult).toHaveBeenLastCalledWith(false);
  });
});

describe("Tooltips", () => {
  it("shows on focus and hides on blur", () => {
    render(<Tooltips text="Saves the draft" />);
    const trigger = screen.getByText("Hover or focus me");
    fireEvent.focus(trigger);
    expect(screen.getByRole("tooltip").textContent).toBe("Saves the draft");
    fireEvent.blur(trigger);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("ToastNotifications", () => {
  it("dismisses only the chosen message and reports its id", () => {
    const onDismiss = vi.fn();
    const { container } = render(<ToastNotifications onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss Changes saved" }));
    expect(onDismiss).toHaveBeenCalledWith("saved");
    expect(container.querySelector('[data-toast="saved"]')).toBeNull();
    expect(container.querySelector('[data-toast="synced"]')).not.toBeNull();
  });
});

describe("ProgressBars", () => {
  it("clamps the value to 0 to 100", () => {
    expect(clampProgress(-5)).toBe(0);
    expect(clampProgress(140)).toBe(100);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(42)).toBe(42);
  });

  it("reports the clamped value to assistive technology", () => {
    render(<ProgressBars value={250} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  });
});
