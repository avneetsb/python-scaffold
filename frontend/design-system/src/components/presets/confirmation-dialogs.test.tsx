import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { ConfirmationDialogs } from "./confirmation-dialogs";

describe("ConfirmationDialogs (research confirmation-dialogs.md)", () => {
  it("reports confirm as true and returns focus to the trigger", () => {
    const onResult = vi.fn();
    render(<ConfirmationDialogs onResult={onResult} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onResult).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Start");
  });

  it("reports cancel as false", () => {
    const onResult = vi.fn();
    render(<ConfirmationDialogs onResult={onResult} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onResult).toHaveBeenLastCalledWith(false);
  });

  it("reports Escape as false", () => {
    const onResult = vi.fn();
    render(<ConfirmationDialogs onResult={onResult} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onResult).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("is an alertdialog named by its question and starts focus on Cancel", () => {
    render(<ConfirmationDialogs question="Remove this account?" />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("alertdialog", { name: "Remove this account?" })).toBeTruthy();
    expect(document.activeElement?.textContent).toBe("Cancel");
  });

  it("names itself with a fixed prompt when the question is empty", () => {
    render(<ConfirmationDialogs question="" />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("alertdialog", { name: "Nothing to confirm." })).toBeTruthy();
  });

  it("announces working and errors, disables confirm while working, and disables the trigger", () => {
    const { rerender } = render(<ConfirmationDialogs loading />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("status").textContent).toBe("Working…");
    expect((screen.getByRole("button", { name: "Delete" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    rerender(<ConfirmationDialogs error="Delete failed" />);
    expect(screen.getByRole("alert").textContent).toBe("Delete failed");
    rerender(<ConfirmationDialogs disabled />);
    expect((screen.getByRole("button", { name: "Start" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ConfirmationDialogs />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container confirmationdialogs (min-width: 640px)");
    const root = container.querySelector("[data-confirmation-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
