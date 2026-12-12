import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActivityFeeds, newestFirst } from "./activity-feeds";
import { KanbanBoards, moveCard } from "./kanban-boards";
import { DataTables, sortRows } from "./data-tables";
import { Timelines, orderTimeline } from "./timelines";

describe("sortRows", () => {
  it("sorts numbers numerically and text alphabetically", () => {
    expect(
      sortRows(
        [
          ["a", "10"],
          ["b", "9"],
        ],
        1,
        "asc",
      ),
    ).toEqual([
      ["b", "9"],
      ["a", "10"],
    ]);
    expect(
      sortRows(
        [
          ["b", "x"],
          ["a", "y"],
        ],
        0,
        "asc",
      ),
    ).toEqual([
      ["a", "y"],
      ["b", "x"],
    ]);
    expect(
      sortRows(
        [
          ["a", "1"],
          ["b", "2"],
        ],
        1,
        "desc",
      ),
    ).toEqual([
      ["b", "2"],
      ["a", "1"],
    ]);
  });
});

describe("DataTables", () => {
  it("toggles ascending then descending when a header is clicked", () => {
    render(<DataTables />);
    const amount = screen.getByRole("columnheader", { name: "Amount" });
    fireEvent.click(within(amount).getByRole("button"));
    expect(amount.getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(within(amount).getByRole("button"));
    expect(amount.getAttribute("aria-sort")).toBe("descending");
    const firstCell = screen.getAllByRole("cell")[1];
    expect(firstCell?.textContent).toBe("1200");
  });
});

describe("orderTimeline", () => {
  it("orders by date and places undated events last", () => {
    expect(
      orderTimeline([
        { date: "2026-03-01", text: "late" },
        { date: "soon", text: "undated" },
        { date: "2026-01-01", text: "early" },
      ]).map((e) => e.text),
    ).toEqual(["early", "late", "undated"]);
  });
});

describe("Timelines", () => {
  it("renders oldest first", () => {
    const { container } = render(<Timelines />);
    expect(container.querySelector("time")?.textContent).toBe("2026-01-15");
  });
});

describe("newestFirst and ActivityFeeds", () => {
  it("orders newest first and keeps ties in given order", () => {
    expect(
      newestFirst([
        { at: 1, text: "a" },
        { at: 5, text: "b" },
        { at: 5, text: "c" },
      ]).map((i) => i.text),
    ).toEqual(["b", "c", "a"]);
  });

  it("shows at most the limit", () => {
    render(<ActivityFeeds limit={2} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")[0]?.textContent).toBe("Grace merged a change");
  });
});

describe("moveCard", () => {
  it("moves a card and leaves the board unchanged for unknown targets", () => {
    const board = { Todo: ["x"], Done: [] };
    expect(moveCard(board, "x", "Done")).toEqual({ Todo: [], Done: ["x"] });
    expect(moveCard(board, "x", "Nowhere")).toBe(board);
  });
});

describe("KanbanBoards", () => {
  it("moves a card to another column and reports the move", () => {
    const onMove = vi.fn();
    render(<KanbanBoards onMove={onMove} />);
    const todo = screen.getByRole("region", { name: "Todo" });
    fireEvent.click(
      within(todo).getAllByRole("button", { name: "Move to Doing" })[0] as HTMLElement,
    );
    expect(onMove).toHaveBeenCalledWith("Write spec", "Doing");
    expect(
      within(screen.getByRole("region", { name: "Doing" })).getByText("Write spec"),
    ).toBeInTheDocument();
  });
});
