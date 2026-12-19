import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { weekdayHourTotals } from "../../finance/trade-analytics";
import { HourWeekdayHeatmap } from "./hour-weekday-heatmap";

// Research fin-analytics.md: rows are Monday to Sunday, columns are hours; a blank cell has no trades; each filled cell shows
// the sign of its net P&L and its trade count; a cell under the low-sample threshold is marked. Fixture (USD minor units):
// Monday 09:00 three trades net +25000; Wednesday 14:00 two trades net -11000; Friday 10:00 one trade net -15000.

const trades = [
  { weekday: 1, hour: 9, netPnlMinor: 12000 },
  { weekday: 1, hour: 9, netPnlMinor: 8000 },
  { weekday: 1, hour: 9, netPnlMinor: 5000 },
  { weekday: 3, hour: 14, netPnlMinor: -7000 },
  { weekday: 3, hour: 14, netPnlMinor: -4000 },
  { weekday: 5, hour: 10, netPnlMinor: -15000 },
];

describe("HourWeekdayHeatmap (research fin-analytics.md)", () => {
  it("names its region and states the time zone of the hour axis", () => {
    render(<HourWeekdayHeatmap trades={trades} timeZone="America/New_York" />);
    expect(screen.getByRole("region", { name: "Hour by weekday performance" })).toBeTruthy();
    expect(
      screen.getByText(
        "6 closed trades in 3 weekday and hour cells. Hours are in America/New_York.",
      ),
    ).toBeTruthy();
  });

  it("writes the sign, the count and the low-sample mark in each filled cell", () => {
    const { container } = render(
      <HourWeekdayHeatmap trades={trades} timeZone="America/New_York" />,
    );
    const filled = Array.from(container.querySelectorAll('td[data-state="filled"]')).map((c) => ({
      text: c.textContent,
      sign: c.getAttribute("data-sign"),
      strength: c.getAttribute("data-strength"),
      lowSample: c.hasAttribute("data-low-sample"),
    }));
    expect(filled).toEqual([
      { text: "+3*", sign: "+", strength: "100", lowSample: true },
      { text: "−2*", sign: "−", strength: "55", lowSample: true },
      { text: "−1*", sign: "−", strength: "68", lowSample: true },
    ]);
  });

  it("leaves cells with no trades blank rather than zero", () => {
    const { container } = render(<HourWeekdayHeatmap trades={trades} />);
    const empty = container.querySelectorAll('td[data-state="empty"]');
    expect(empty.length).toBe(7 * 24 - 3);
    expect(Array.from(empty).every((c) => c.textContent === "")).toBe(true);
  });

  it("lists rows Monday first and states the sign and count convention in the caption", () => {
    const { container } = render(
      <HourWeekdayHeatmap trades={trades} timeZone="America/New_York" />,
    );
    const rowLabels = Array.from(container.querySelectorAll("tbody th")).map(
      (th) => th.textContent,
    );
    expect(rowLabels).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(container.querySelector("caption")?.textContent).toContain(
      "* marks fewer than 5 trades.",
    );
  });

  it("changes its cells when a trade changes", () => {
    const { container, rerender } = render(<HourWeekdayHeatmap trades={trades} />);
    const before = container.innerHTML;
    rerender(<HourWeekdayHeatmap trades={[{ weekday: 0, hour: 0, netPnlMinor: 100 }]} />);
    expect(container.innerHTML).not.toBe(before);
    expect(container.querySelectorAll('td[data-state="filled"]').length).toBe(1);
  });

  it("rejects a weekday outside 0 to 6 before drawing", () => {
    expect(() => weekdayHourTotals([{ weekday: 7, hour: 1, netPnlMinor: 1 }])).toThrow(
      "Weekday must be 0 (Sunday) to 6: 7",
    );
  });

  it("states the empty state and draws no table", () => {
    const { container } = render(<HourWeekdayHeatmap trades={[]} />);
    expect(screen.getByText("No closed trades to map.")).toBeTruthy();
    expect(container.querySelector("table")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<HourWeekdayHeatmap loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading heatmap…");
    rerender(<HourWeekdayHeatmap error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<HourWeekdayHeatmap trades={trades} />);
    const root = container.querySelector("[data-heatmap-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container hour-weekday-heatmap (min-width: 640px)",
    );
  });
});
