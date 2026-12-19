import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DateRangePickers, isValidRange } from "./date-range-pickers";

describe("DateRangePickers (research date-range-pickers.md)", () => {
  it("accepts a range only when both ends are dates and the end is on or after the start", () => {
    expect(isValidRange("2026-01-01", "2026-01-05")).toBe(true);
    expect(isValidRange("2026-01-05", "2026-01-05")).toBe(true);
    expect(isValidRange("2026-01-05", "2026-01-01")).toBe(false);
    expect(isValidRange("2026-01", "2026-01-05")).toBe(false);
  });

  it("groups the two dates under the label", () => {
    render(<DateRangePickers label="Stay" />);
    expect(screen.getByRole("group", { name: "Stay" })).toBeTruthy();
    expect(screen.getByLabelText("Start")).toBeTruthy();
    expect(screen.getByLabelText("End")).toBeTruthy();
  });

  it("reports null and flags an end before the start, then reports the range once valid", () => {
    const onChange = vi.fn();
    render(<DateRangePickers label="Stay" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Start"), { target: { value: "2026-03-10" } });
    fireEvent.change(screen.getByLabelText("End"), { target: { value: "2026-03-01" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("alert").textContent).toContain("on or after the start date");
    fireEvent.change(screen.getByLabelText("End"), { target: { value: "2026-03-20" } });
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-03-10", end: "2026-03-20" });
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DateRangePickers label="Stay" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container date-range (min-width: 640px)");
    const root = container.querySelector("[data-range-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
