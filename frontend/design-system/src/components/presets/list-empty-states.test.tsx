import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ActivityFeeds } from "./activity-feeds";
import { Chips } from "./chips";
import { Pills } from "./pills";

/** State matrix for lists: an empty list says so in words instead of rendering nothing. */
describe("list empty states", () => {
  it("chips say so once every filter has been removed", () => {
    render(<Chips items={["Open"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter Open" }));
    expect(screen.getByText("No filters applied.")).toBeTruthy();
  });

  it("pills say so when there is nothing to choose", () => {
    render(<Pills items={[]} label="Tags" />);
    expect(screen.getByText("No tags to choose from.")).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("activity feeds say so when there are no events", () => {
    render(<ActivityFeeds items={[]} label="Recent activity" />);
    expect(screen.getByText("No recent activity.")).toBeTruthy();
  });

  it("activity feeds still list events when there are some", () => {
    render(<ActivityFeeds items={[{ at: 1, text: "Ada commented" }]} />);
    expect(screen.getByText("Ada commented")).toBeTruthy();
  });
});
