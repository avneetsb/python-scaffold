import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  JournalTimeline,
  formatJournalTime,
  timelineFor,
  type JournalEvent,
} from "./journal-timeline";

// JournalTimeline (research journal-timeline.md): events read oldest first in a fixed UTC stamp, the kind filter
// narrows them, and the count of shown events is announced.

const at0930 = Date.UTC(2026, 11, 1, 9, 30);
const at0905 = Date.UTC(2026, 11, 1, 9, 5);
const at1545 = Date.UTC(2026, 11, 1, 15, 45);
const events: JournalEvent[] = [
  { at: at1545, kind: "exit", text: "Sold 100 at 13.10" },
  { at: at0930, kind: "entry", text: "Breakout long, 100 at 12.34" },
  { at: at0905, kind: "note", text: "Pre-market plan written" },
];

function shownTexts(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("li")).map((li) => li.textContent ?? "");
}

describe("timelineFor and formatJournalTime (exact output)", () => {
  it("sorts oldest first and filters by kind without changing the input", () => {
    expect(timelineFor(events, "all").map((e) => e.at)).toEqual([at0905, at0930, at1545]);
    expect(timelineFor(events, "exit").map((e) => e.text)).toEqual(["Sold 100 at 13.10"]);
    expect(events[0]?.at).toBe(at1545);
  });

  it("formats a UTC instant as a fixed minute stamp", () => {
    expect(formatJournalTime(at0930)).toBe("2026-12-01 09:30 UTC");
    expect(formatJournalTime(at1545)).toBe("2026-12-01 15:45 UTC");
  });
});

describe("JournalTimeline input dependence", () => {
  it("lists every event in time order with its exact stamp and kind", () => {
    const { container } = render(<JournalTimeline events={events} />);
    expect(shownTexts(container)).toEqual([
      "2026-12-01 09:05 UTC Note: Pre-market plan written",
      "2026-12-01 09:30 UTC Entry: Breakout long, 100 at 12.34",
      "2026-12-01 15:45 UTC Exit: Sold 100 at 13.10",
    ]);
  });

  it("narrows the events to the kind chosen in the filter", () => {
    const { container } = render(<JournalTimeline events={events} />);
    fireEvent.change(screen.getByLabelText("Show"), { target: { value: "entry" } });
    expect(shownTexts(container)).toEqual([
      "2026-12-01 09:30 UTC Entry: Breakout long, 100 at 12.34",
    ]);
    expect(screen.getByRole("status").textContent).toBe("Showing 1 of 3 events.");
  });

  it("starts on the filter it is given", () => {
    render(<JournalTimeline events={events} filter="note" />);
    expect((screen.getByLabelText("Show") as HTMLSelectElement).value).toBe("note");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("says how many events match when the filter has none", () => {
    const { container } = render(<JournalTimeline events={[events[0]!]} />);
    fireEvent.change(screen.getByLabelText("Show"), { target: { value: "note" } });
    expect(shownTexts(container)).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe("Showing 0 of 1 events.");
  });
});

describe("JournalTimeline frame (research journal-timeline.md)", () => {
  it("names its region and labels the filter", () => {
    render(<JournalTimeline label="Journal timeline" events={events} />);
    expect(screen.getByRole("region", { name: "Journal timeline" })).toBeTruthy();
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(3);
  });

  it("gives each time element a machine-readable dateTime", () => {
    const { container } = render(<JournalTimeline events={[events[1]!]} />);
    expect(container.querySelector("time")?.getAttribute("datetime")).toBe(
      "2026-12-01T09:30:00.000Z",
    );
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<JournalTimeline events={[]} />);
    expect(screen.getByText("No journal entries for this trade.")).toBeTruthy();
    expect(screen.queryByLabelText("Show")).toBeNull();
    rerender(<JournalTimeline loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading journal…");
    rerender(<JournalTimeline error="Journal unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Journal unavailable");
  });

  it("disables the filter when the timeline is disabled", () => {
    render(<JournalTimeline events={events} disabled />);
    expect((screen.getByLabelText("Show") as HTMLSelectElement).disabled).toBe(true);
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<JournalTimeline events={events} />);
    const root = container.querySelector("[data-journal-timeline-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("journal-timeline");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container journal-timeline (min-width: 640px)",
    );
  });
});
