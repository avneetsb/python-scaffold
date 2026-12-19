import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

import { ActionSheets } from "./action-sheets";

describe("ActionSheets (research action-sheets.md)", () => {
  it("reports the chosen action, closes, and returns focus to the trigger", () => {
    const onChoose = vi.fn();
    render(<ActionSheets onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.click(screen.getByRole("button", { name: "Email" }));
    expect(onChoose).toHaveBeenCalledWith("Email");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Share");
  });

  it("reports null when cancelled and when Escape is pressed", () => {
    const onChoose = vi.fn();
    render(<ActionSheets onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChoose).toHaveBeenLastCalledWith(null);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onChoose).toHaveBeenLastCalledWith(null);
  });

  it("is a dialog named by its title, listing each action as a choice", () => {
    render(<ActionSheets title="Share" actions={["Copy link", "Email"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    const sheet = screen.getByRole("dialog", { name: "Share" });
    expect(within(sheet).getAllByRole("button")).toHaveLength(3);
    expect(document.activeElement?.textContent).toBe("Copy link");
  });

  it("says so when there are no actions, and still offers Cancel", () => {
    render(<ActionSheets actions={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(screen.getByText("No actions available.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
  });

  it("announces loading and error instead of the actions, and disables the trigger", () => {
    const { rerender } = render(<ActionSheets loading />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(screen.getByRole("status").textContent).toBe("Loading actions…");
    expect(screen.queryByRole("button", { name: "Email" })).toBeNull();
    rerender(<ActionSheets error="Actions unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Actions unavailable");
    rerender(<ActionSheets disabled />);
    expect((screen.getByRole("button", { name: "Share" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ActionSheets />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container actionsheets (min-width: 640px)");
    const root = container.querySelector("[data-action-sheets-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
