import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CandlestickCharts } from "./candlestick-charts";

// Research candlestick-charts.md: rows are validated before drawing, the region is named, the description
// reports the net move and the rejected rows, and rows that are all invalid are announced as an alert.

const rows = [
  { open: 1, high: 3, low: 0, close: 2 },
  { open: 2, high: 4, low: 1, close: 3 },
];

describe("CandlestickCharts (research candlestick-charts.md)", () => {
  it("names its region and describes the net move and the highest high", () => {
    render(<CandlestickCharts rows={rows} labels={["Mon", "Tue"]} />);
    expect(screen.getByRole("region", { name: "Candlestick charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "OHLC of 2 periods (0 rejected): net move 2 from first open to last close; highest high 4 at Tue.",
    );
  });

  it("changes its drawing when its rows change", () => {
    const a = render(<CandlestickCharts rows={rows} />).container.innerHTML;
    const b = render(<CandlestickCharts rows={rows.slice(0, 1)} />).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing when there are no rows", () => {
    const { container } = render(<CandlestickCharts />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces rejected rows as an alert when no row is valid", () => {
    render(<CandlestickCharts rows={[{ open: 5, high: 1, low: 0, close: 2 }]} />);
    expect(screen.getByRole("alert").textContent).toBe(
      "All 1 rows were rejected: high must be at least open and close, and low at most open and close.",
    );
  });

  it("announces loading and errors, and emits its md container rule", () => {
    const { container, rerender } = render(<CandlestickCharts rows={rows} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading candlestick charts…");
    rerender(<CandlestickCharts rows={rows} error="Feed unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Feed unavailable");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container candlestick-charts (min-width: 640px)",
    );
  });
});
