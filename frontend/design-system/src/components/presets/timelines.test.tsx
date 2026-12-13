import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Timelines } from "./timelines";

// Timelines (research timelines.md): the order of the entries follows the supplied dates, not a fixed list.

function dates(ui: React.ReactElement): string[] {
  const { container, unmount } = render(ui);
  const out = Array.from(container.querySelectorAll("time")).map((t) => t.textContent ?? "");
  unmount();
  return out;
}

describe("Timelines input dependence", () => {
  it("orders the supplied events oldest first", () => {
    expect(
      dates(
        <Timelines
          events={[
            { date: "2026-03-02", text: "Launch" },
            { date: "2026-01-15", text: "Kick-off" },
          ]}
        />,
      ),
    ).toEqual(["2026-01-15", "2026-03-02"]);
  });

  it("changes its output when the input changes", () => {
    const a = dates(
      <Timelines
        events={[
          { date: "2026-01-01", text: "a" },
          { date: "2026-02-01", text: "b" },
        ]}
      />,
    );
    const b = dates(
      <Timelines
        events={[
          { date: "2026-02-01", text: "b" },
          { date: "2026-01-01", text: "a" },
        ]}
      />,
    );
    expect(b).toEqual(a);
    expect(dates(<Timelines events={[{ date: "2026-05-05", text: "only" }]} />)).not.toEqual(a);
  });

  it("keeps an undated entry last without a time element", () => {
    const { container } = render(
      <Timelines
        events={[
          { date: "soon", text: "Undated" },
          { date: "2026-01-01", text: "Dated" },
        ]}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(["2026-01-01 Dated", "Undated"]);
    expect(container.querySelectorAll("time")).toHaveLength(1);
  });
});

describe("Timelines frame (research timelines.md)", () => {
  it("names its region and exposes the entries as a list", () => {
    render(<Timelines label="History" />);
    expect(screen.getByRole("region", { name: "History" })).toBeTruthy();
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<Timelines events={[]} />);
    expect(screen.getByText("No events recorded.")).toBeTruthy();
    rerender(<Timelines loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading history…");
    rerender(<Timelines error="History unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("History unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<Timelines />);
    const root = container.querySelector("[data-timelines-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("timelines");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container timelines (min-width: 640px)",
    );
  });
});
