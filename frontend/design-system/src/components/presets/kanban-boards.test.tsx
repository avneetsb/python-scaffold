import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { KanbanBoards } from "./kanban-boards";

// Kanban boards (research kanban-boards.md): a card moves by its own buttons; focus follows the moved card.

describe("KanbanBoards behaviour", () => {
  it("moves a card to the chosen column and reports the move", () => {
    const onMove = vi.fn();
    render(<KanbanBoards onMove={onMove} />);
    const todo = screen.getByRole("region", { name: "Todo" });
    fireEvent.click(
      within(todo).getAllByRole("button", { name: "Move to Doing" })[0] as HTMLElement,
    );
    expect(onMove).toHaveBeenCalledWith("Write spec", "Doing");
    const doing = screen.getByRole("region", { name: "Doing" });
    expect(within(doing).getByText("Write spec")).toBeTruthy();
    expect(within(todo).queryByText("Write spec")).toBeNull();
  });

  it("returns focus to the moved card", () => {
    render(<KanbanBoards />);
    const todo = screen.getByRole("region", { name: "Todo" });
    fireEvent.click(
      within(todo).getAllByRole("button", { name: "Move to Doing" })[0] as HTMLElement,
    );
    expect(document.activeElement?.getAttribute("data-card")).toBe("Write spec");
  });

  it("names each card's group so its buttons have a context", () => {
    render(<KanbanBoards initial={{ Todo: ["Write spec"], Done: [] }} />);
    const group = screen.getByRole("group", { name: "Write spec" });
    expect(within(group).getByRole("button", { name: "Move to Done" })).toBeTruthy();
  });
});

describe("KanbanBoards frame and states", () => {
  it("names its region and each column", () => {
    render(<KanbanBoards label="Work" />);
    expect(screen.getByRole("region", { name: "Work" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Doing" })).toBeTruthy();
  });

  it("says when a column has no cards after its last card moves out", () => {
    render(<KanbanBoards initial={{ Todo: ["Only"], Done: [] }} />);
    const todo = screen.getByRole("region", { name: "Todo" });
    fireEvent.click(within(todo).getByRole("button", { name: "Move to Done" }));
    expect(within(todo).getByText("No cards in this column.")).toBeTruthy();
  });

  it("says so when the board has no columns", () => {
    render(<KanbanBoards initial={{}} />);
    expect(screen.getByText("No columns on this board.")).toBeTruthy();
  });

  it("disables every move button and marks the region disabled", () => {
    render(<KanbanBoards disabled />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
    for (const b of buttons) expect((b as HTMLButtonElement).disabled).toBe(true);
    expect(
      screen.getByRole("region", { name: "Kanban boards" }).getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it("states loading and error in place of the board", () => {
    const { rerender } = render(<KanbanBoards loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading kanban boards…");
    rerender(<KanbanBoards error="Board unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Board unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<KanbanBoards />);
    const root = container.querySelector("[data-kanban-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container kanban-boards (min-width: 640px)",
    );
  });
});
