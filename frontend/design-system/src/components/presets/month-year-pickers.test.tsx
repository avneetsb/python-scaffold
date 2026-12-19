import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MonthYearPickers, isValidMonth } from "./month-year-pickers";

describe("MonthYearPickers (research month-year-pickers.md)", () => {
  it("accepts only YYYY-MM with a month from 01 to 12", () => {
    expect(isValidMonth("2026-03")).toBe(true);
    expect(isValidMonth("2026-12")).toBe(true);
    expect(isValidMonth("2026-13")).toBe(false);
    expect(isValidMonth("2026-00")).toBe(false);
    expect(isValidMonth("2026-3")).toBe(false);
  });

  it("names the month field by its label and reports only in-range months", () => {
    const onChange = vi.fn();
    render(
      <MonthYearPickers label="Billing month" min="2026-01" max="2026-12" onChange={onChange} />,
    );
    const field = screen.getByLabelText(/Billing month/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "2027-02" } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("in range");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(field, { target: { value: "2026-06" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-06");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MonthYearPickers label="Billing month" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container month-year (min-width: 640px)");
    const root = container.querySelector("[data-month-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
