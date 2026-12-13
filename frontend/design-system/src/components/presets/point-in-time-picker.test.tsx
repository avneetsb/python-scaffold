import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Observation } from "../../finance/asof";
import { asOfReadout, knownTimes, PointInTimePicker, utcDate } from "./point-in-time-picker";

// Research fin-compare.md: a value is read as of a date and comes from the latest revision known on or before it;
// restatements do not change an earlier answer. Fixture: 2026Q3 first known 2026-10-15 at 125000 minor (1250.00 USD),
// revised 2026-11-20 to 126450 (1264.50 USD). 2026Q2 is known 2026-07-20 at 98000 and must never leak into Q3.

const OBS: readonly Observation[] = [
  { period: "2026Q2", valueMinor: 98000n, knownAtMs: Date.UTC(2026, 6, 20) },
  { period: "2026Q3", valueMinor: 125000n, knownAtMs: Date.UTC(2026, 9, 15) },
  { period: "2026Q3", valueMinor: 126450n, knownAtMs: Date.UTC(2026, 10, 20) },
];

describe("point-in-time helpers (research fin-compare.md)", () => {
  it("formats the as-of date in UTC", () => {
    expect(utcDate(Date.UTC(2026, 9, 31, 23, 59))).toBe("2026-10-31");
  });

  it("offers only the known-at times for the period, oldest first", () => {
    expect(knownTimes(OBS, "2026Q3")).toEqual([Date.UTC(2026, 9, 15), Date.UTC(2026, 10, 20)]);
    expect(knownTimes(OBS, "2026Q1")).toEqual([]);
  });

  it("reads the first revision before the restatement, with exact decimals", () => {
    expect(asOfReadout(OBS, "2026Q3", Date.UTC(2026, 9, 31), "USD")).toBe(
      "2026Q3 as of 2026-10-31: 1250.00 USD, from the revision known 2026-10-15 (1 revision known by then).",
    );
  });

  it("reads the restated value once the revision is known", () => {
    expect(asOfReadout(OBS, "2026Q3", Date.UTC(2026, 10, 20), "USD")).toBe(
      "2026Q3 as of 2026-11-20: 1264.50 USD, from the revision known 2026-11-20 (2 revisions known by then).",
    );
  });

  it("states when nothing was yet known, and never returns a later figure", () => {
    expect(asOfReadout(OBS, "2026Q3", Date.UTC(2026, 9, 1), "USD")).toBe(
      "Nothing was known for 2026Q3 as of 2026-10-01.",
    );
  });
});

describe("PointInTimePicker (research fin-compare.md)", () => {
  it("defaults to the latest known time and reads the restated value", () => {
    render(<PointInTimePicker observations={OBS} />);
    const select = screen.getByLabelText("As of") as HTMLSelectElement;
    expect(select.value).toBe(String(Date.UTC(2026, 10, 20)));
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual([
      "2026-10-15",
      "2026-11-20",
    ]);
    expect(screen.getByRole("status").textContent).toBe(
      "2026Q3 as of 2026-11-20: 1264.50 USD, from the revision known 2026-11-20 (2 revisions known by then).",
    );
  });

  it("moves the readout back to the earlier revision and reports the chosen time", () => {
    const onAsOfChange = vi.fn();
    render(<PointInTimePicker observations={OBS} onAsOfChange={onAsOfChange} />);
    fireEvent.change(screen.getByLabelText("As of"), {
      target: { value: String(Date.UTC(2026, 9, 15)) },
    });
    expect(onAsOfChange).toHaveBeenCalledWith(Date.UTC(2026, 9, 15));
    expect(screen.getByRole("status").textContent).toBe(
      "2026Q3 as of 2026-10-15: 1250.00 USD, from the revision known 2026-10-15 (1 revision known by then).",
    );
  });

  it("disables the select and says so when the period has no revisions", () => {
    render(<PointInTimePicker observations={OBS} period="2026Q1" />);
    expect((screen.getByLabelText("As of") as HTMLSelectElement).disabled).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("No revisions of 2026Q1 are recorded.");
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<PointInTimePicker observations={OBS} />);
    expect(screen.getByRole("region", { name: "Point-in-time as-of picker" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container point-in-time-picker (min-width: 640px)",
    );
    const root = container.querySelector("[data-point-in-time-picker-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("point-in-time-picker");
  });
});
