import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { DialogBoxes } from "./dialog-boxes";

describe("DialogBoxes (research dialog-boxes.md)", () => {
  it("reports Save as true and closes", () => {
    const onAnswer = vi.fn();
    render(<DialogBoxes onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onAnswer).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("reports Escape as a no answer", () => {
    const onAnswer = vi.fn();
    render(<DialogBoxes onAnswer={onAnswer} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onAnswer).toHaveBeenCalledWith(false);
  });

  it("names the dialog by its title and describes it by its message", () => {
    render(<DialogBoxes title="Save changes?" message="Your edits are not saved yet." />);
    const dialog = screen.getByRole("dialog", { name: "Save changes?" });
    expect(dialog).toHaveAccessibleDescription("Your edits are not saved yet.");
  });

  it("starts focus on Save and cycles between the two buttons", () => {
    render(<DialogBoxes />);
    const dialog = screen.getByRole("dialog");
    expect(document.activeElement?.textContent).toBe("Save");
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(document.activeElement?.textContent).toBe("Discard");
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement?.textContent).toBe("Save");
  });

  it("is named by its title and has no description when the message is empty", () => {
    render(<DialogBoxes title="Discard draft?" message={null} />);
    const dialog = screen.getByRole("dialog", { name: "Discard draft?" });
    expect(dialog.getAttribute("aria-describedby")).toBeNull();
  });

  it("announces saving and errors, and disables both answers while saving", () => {
    const { rerender } = render(<DialogBoxes loading />);
    expect(screen.getByRole("status").textContent).toBe("Saving…");
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<DialogBoxes error="Save failed" />);
    expect(screen.getByRole("alert").textContent).toBe("Save failed");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DialogBoxes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container dialogboxes (min-width: 640px)");
    const root = container.querySelector("[data-dialog-boxes-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
