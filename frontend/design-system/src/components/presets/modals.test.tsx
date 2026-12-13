import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Modals, nextFocusIndex } from "./modals";

describe("Modals (research modals.md)", () => {
  it("cycles focus forward and backward and wraps at both ends", () => {
    expect(nextFocusIndex(0, 3, false)).toBe(1);
    expect(nextFocusIndex(2, 3, false)).toBe(0);
    expect(nextFocusIndex(0, 3, true)).toBe(2);
    expect(nextFocusIndex(-1, 3, false)).toBe(0);
    expect(nextFocusIndex(0, 0, false)).toBe(-1);
  });

  it("names the dialog by its title and moves focus to Close when it opens", () => {
    render(<Modals title="Confirm" />);
    fireEvent.click(screen.getByRole("button", { name: "Open Confirm" }));
    const dialog = screen.getByRole("dialog", { name: "Confirm" });
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.activeElement?.textContent).toBe("Close");
  });

  it("wraps Tab and Shift+Tab inside the dialog", () => {
    render(
      <Modals title="Confirm" defaultOpen>
        <button type="button">Save</button>
      </Modals>,
    );
    const dialog = screen.getByRole("dialog", { name: "Confirm" });
    const save = screen.getByRole("button", { name: "Save" });
    save.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement?.textContent).toBe("Close");
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(document.activeElement?.textContent).toBe("Save");
  });

  it("reports each open change and returns focus to the trigger on Escape", () => {
    const onOpenChange = vi.fn();
    render(<Modals title="Confirm" defaultOpen onOpenChange={onOpenChange} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Open Confirm");
  });

  it("shows a sentence instead of content when there is none", () => {
    render(
      <Modals title="Confirm" defaultOpen>
        {null}
      </Modals>,
    );
    expect(screen.getByText("Nothing to show yet.")).toBeTruthy();
  });

  it("announces loading and error instead of the content, and disables the trigger", () => {
    const { rerender } = render(<Modals title="Confirm" defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<Modals title="Confirm" defaultOpen error="Could not load" />);
    expect(screen.getByRole("alert").textContent).toBe("Could not load");
    rerender(<Modals title="Confirm" disabled />);
    expect(
      (screen.getByRole("button", { name: "Open Confirm" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Modals />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container modals (min-width: 640px)");
    const root = container.querySelector("[data-modals-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
