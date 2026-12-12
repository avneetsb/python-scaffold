import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Modals, nextFocusIndex } from "./modals";

/** Dialog focus management (WAI-ARIA Dialog (Modal) pattern): focus stays inside while open and returns on close. */
describe("Modals focus management", () => {
  it("cycles focus forward and backward and wraps at both ends", () => {
    expect(nextFocusIndex(0, 3, false)).toBe(1);
    expect(nextFocusIndex(2, 3, false)).toBe(0);
    expect(nextFocusIndex(0, 3, true)).toBe(2);
    expect(nextFocusIndex(-1, 3, false)).toBe(0);
    expect(nextFocusIndex(-1, 3, true)).toBe(2);
    expect(nextFocusIndex(0, 0, false)).toBe(-1);
  });

  it("moves focus into the dialog when it opens", () => {
    render(<Modals title="Confirm" />);
    fireEvent.click(screen.getByRole("button", { name: "Open Confirm" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.textContent).toBe("Close");
  });

  it("keeps Tab inside the dialog and returns focus to the trigger on Escape", () => {
    render(<Modals title="Confirm" defaultOpen />);
    const dialog = screen.getByRole("dialog");
    const close = screen.getByRole("button", { name: "Close" });
    close.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Open Confirm");
  });
});
