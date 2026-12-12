import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DatePickers, isAllowedDate } from "./date-pickers";

describe("DatePickers (research date-pickers.md)", () => {
  it("accepts only real calendar days in YYYY-MM-DD form within the range", () => {
    expect(isAllowedDate("2026-02-28", "2026-01-01", "2026-12-31")).toBe(true);
    expect(isAllowedDate("2026-02-30")).toBe(false);
    expect(isAllowedDate("2026-2-3")).toBe(false);
    expect(isAllowedDate("2025-12-31", "2026-01-01")).toBe(false);
    expect(isAllowedDate("2027-01-01", undefined, "2026-12-31")).toBe(false);
  });

  it("names the date field by its label", () => {
    render(<DatePickers label="Start date" />);
    expect(screen.getByLabelText("Start date")).toBeTruthy();
  });

  it("reports only allowed dates and flags an out-of-range date as an alert", () => {
    const onChange = vi.fn();
    render(
      <DatePickers label="Start date" min="2026-01-01" max="2026-12-31" onChange={onChange} />,
    );
    const field = screen.getByLabelText(/Start date/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "2027-05-01" } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("2026-01-01");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(field, { target: { value: "2026-05-01" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-05-01");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DatePickers label="Start date" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container date (min-width: 640px)");
    const root = container.querySelector("[data-date-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
