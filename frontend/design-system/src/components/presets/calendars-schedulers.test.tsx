import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarsSchedulers } from "./calendars-schedulers";

// Calendars and schedulers (research calendars-schedulers.md): the day sections follow the supplied events.

function days(ui: React.ReactElement): string[] {
  const { container, unmount } = render(ui);
  const out = Array.from(container.querySelectorAll("[data-day]")).map(
    (s) => s.getAttribute("aria-label") ?? "",
  );
  unmount();
  return out;
}

describe("CalendarsSchedulers input dependence", () => {
  it("lists one section per supplied day, in date order", () => {
    expect(
      days(
        <CalendarsSchedulers
          events={[
            { date: "2026-06-03", title: "Demo" },
            { date: "2026-06-01", title: "Kickoff" },
          ]}
        />,
      ),
    ).toEqual(["2026-06-01", "2026-06-03"]);
  });

  it("changes its output when the input changes", () => {
    expect(days(<CalendarsSchedulers events={[{ date: "2026-06-01", title: "a" }]} />)).not.toEqual(
      days(<CalendarsSchedulers events={[{ date: "2026-07-01", title: "a" }]} />),
    );
  });
});

describe("CalendarsSchedulers frame (research calendars-schedulers.md)", () => {
  it("names its region and each day, and lists a day's events in given order", () => {
    render(<CalendarsSchedulers label="Schedule" />);
    expect(screen.getByRole("region", { name: "Schedule" })).toBeTruthy();
    const day = screen.getByRole("region", { name: "2026-06-02" });
    expect(
      within(day)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["Review", "Demo"]);
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<CalendarsSchedulers events={[]} />);
    expect(screen.getByText("No events scheduled.")).toBeTruthy();
    rerender(<CalendarsSchedulers loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading schedule…");
    rerender(<CalendarsSchedulers error="Schedule unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Schedule unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<CalendarsSchedulers />);
    const root = container.querySelector("[data-scheduler-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container calendars-schedulers (min-width: 640px)",
    );
  });
});
