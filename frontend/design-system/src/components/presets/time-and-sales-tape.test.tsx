import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TimeAndSalesTape, tapeRows, type TapePrint } from "./time-and-sales-tape";

// TimeAndSalesTape (research fin-tradebook, Tape Delta recent trades, ARIA log role): prints are ordered by time, each
// tick direction is compared with the print before it, and the time is shown in the chosen zone.

const t0 = Date.UTC(2026, 11, 12, 14, 0, 0);
const prints: TapePrint[] = [
  { timeMs: t0, priceMinor: 10000, quantity: 100 },
  { timeMs: t0 + 1000, priceMinor: 10025, quantity: 200 },
  { timeMs: t0 + 2000, priceMinor: 10025, quantity: 50 },
  { timeMs: t0 + 3000, priceMinor: 9975, quantity: 300 },
];

describe("tapeRows (time order, tick direction)", () => {
  it("lists newest first, with up, no change and down against the print before", () => {
    const rows = tapeRows(prints, 5);
    expect(rows.map((r) => [r.priceMinor, r.quantity, r.direction, r.first])).toEqual([
      [9975n, 300n, "down", false],
      [10025n, 50n, "none", false],
      [10025n, 200n, "up", false],
      [10000n, 100n, "none", true],
    ]);
  });

  it("orders by time even when the feed delivers prints out of order", () => {
    const shuffled = [prints[2], prints[0], prints[3], prints[1]].filter(
      (p): p is TapePrint => p !== undefined,
    );
    expect(tapeRows(shuffled, 5)).toEqual(tapeRows(prints, 5));
  });

  it("rounds each price to the tick before comparing, so 10037 is 10025 on a 25 grid", () => {
    const rows = tapeRows(
      [
        { timeMs: t0, priceMinor: 10025, quantity: 1 },
        { timeMs: t0 + 1, priceMinor: 10037, quantity: 1 },
      ],
      25,
    );
    expect(rows.map((r) => [r.priceMinor, r.direction])).toEqual([
      [10025n, "none"],
      [10025n, "none"],
    ]);
  });
});

describe("TimeAndSalesTape input dependence", () => {
  it("writes each print in the currency with its size and tick word", () => {
    const { container } = render(<TimeAndSalesTape prints={prints} tickSizeMinor={5} />);
    const items = Array.from(container.querySelectorAll("li"));
    expect(items).toHaveLength(4);
    expect(within(items[0] as HTMLElement).getByText("$99.75")).toBeTruthy();
    expect(within(items[0] as HTMLElement).getByText("300")).toBeTruthy();
    expect(within(items[0] as HTMLElement).getByText("Down tick")).toBeTruthy();
    expect(within(items[3] as HTMLElement).getByText("First print")).toBeTruthy();
  });

  it("shows the time in the chosen zone and in ISO form on the element", () => {
    const { container } = render(<TimeAndSalesTape prints={prints} timeZone="UTC" />);
    const last = container.querySelector("li:last-child time") as HTMLTimeElement;
    expect(last.textContent).toBe("14:00:00");
    expect(last.getAttribute("datetime")).toBe("2026-12-12T14:00:00.000Z");
  });

  it("says so when there are no prints", () => {
    const { getByText } = render(<TimeAndSalesTape prints={[]} />);
    expect(getByText("No prints yet.")).toBeTruthy();
  });
});

describe("TimeAndSalesTape frame (log role, container query)", () => {
  it("is a log that is not announced print by print and can be scrolled from the keyboard", () => {
    const { container } = render(<TimeAndSalesTape />);
    const list = container.querySelector("ol") as HTMLElement;
    expect(list.getAttribute("role")).toBe("log");
    expect(list.getAttribute("aria-live")).toBe("off");
    expect(list.getAttribute("tabindex")).toBe("0");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TimeAndSalesTape />);
    const root = container.querySelector("[data-time-and-sales-tape-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("time-and-sales-tape");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container time-and-sales-tape (min-width: 640px)",
    );
  });
});
