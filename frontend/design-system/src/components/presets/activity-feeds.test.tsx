import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ActivityFeeds } from "./activity-feeds";

// ActivityFeeds (research activity-feeds.md): a static, newest-first list. The limit decides how many are shown, and
// the feed says how many are hidden.

const events = [
  { at: 100, text: "Ada commented" },
  { at: 300, text: "Grace merged a change" },
  { at: 200, text: "Linus reviewed" },
];

describe("ActivityFeeds input dependence", () => {
  it("shows the newest events first", () => {
    render(<ActivityFeeds items={events} limit={3} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Grace merged a change",
      "Linus reviewed",
      "Ada commented",
    ]);
  });

  it("changes its output when the limit changes, and says how many are hidden", () => {
    const { rerender } = render(<ActivityFeeds items={events} limit={1} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("Showing 1 of 3 events.")).toBeTruthy();
    rerender(<ActivityFeeds items={events} limit={3} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText(/Showing/)).toBeNull();
  });
});

describe("ActivityFeeds frame (research activity-feeds.md)", () => {
  it("names its region by the label", () => {
    render(<ActivityFeeds label="Recent activity" />);
    expect(screen.getByRole("region", { name: "Recent activity" })).toBeTruthy();
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<ActivityFeeds items={[]} />);
    expect(screen.getByText("No recent activity.")).toBeTruthy();
    rerender(<ActivityFeeds loading label="Recent activity" />);
    expect(screen.getByRole("status").textContent).toBe("Loading recent activity…");
    rerender(<ActivityFeeds error="Activity unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Activity unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ActivityFeeds />);
    const root = container.querySelector("[data-activity-feeds-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("activity-feeds");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container activity-feeds (min-width: 640px)",
    );
  });
});
