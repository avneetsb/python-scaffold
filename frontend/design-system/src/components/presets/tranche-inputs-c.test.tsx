import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AutocompleteInputs } from "./autocomplete-inputs";
import { DatetimePickers, combineDatetime } from "./datetime-pickers";
import { MonthYearPickers, isValidMonth } from "./month-year-pickers";
import { MultiLineTextAreas, textBudget } from "./multi-line-text-areas";

describe("combineDatetime", () => {
  it("combines only when both the date and the time are valid", () => {
    expect(combineDatetime("2026-06-10", "14:05")).toBe("2026-06-10 14:05");
    expect(combineDatetime("2026-02-30", "14:05")).toBeNull();
    expect(combineDatetime("2026-06-10", "25:00")).toBeNull();
  });
});

describe("DatetimePickers", () => {
  it("reports null until both parts are valid", () => {
    const onChange = vi.fn();
    render(<DatetimePickers onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-06-10" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "14:05" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-06-10 14:05");
  });
});

describe("isValidMonth", () => {
  it("accepts YYYY-MM with months 01 to 12", () => {
    expect(isValidMonth("2026-12")).toBe(true);
    expect(isValidMonth("2026-13")).toBe(false);
    expect(isValidMonth("2026-1")).toBe(false);
  });
});

describe("MonthYearPickers", () => {
  it("reports an in-range month and flags one outside the range", () => {
    const onChange = vi.fn();
    render(<MonthYearPickers min="2026-01" max="2026-06" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Billing month"), { target: { value: "2026-03" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-03");
    fireEvent.change(screen.getByLabelText("Billing month"), { target: { value: "2026-09" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("AutocompleteInputs", () => {
  it("suggests matches and fills the field with the chosen one", () => {
    const onSelect = vi.fn();
    render(<AutocompleteInputs onSelect={onSelect} />);
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.change(screen.getByLabelText("Assignee"), { target: { value: "al" } });
    expect(screen.getByRole("option", { name: "Alice" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Alan" }));
    expect(onSelect).toHaveBeenCalledWith("Alan");
    expect((screen.getByLabelText("Assignee") as HTMLInputElement).value).toBe("Alan");
  });
});

describe("textBudget", () => {
  it("reports characters remaining and whether the limit is exceeded", () => {
    expect(textBudget("hello", 10)).toEqual({ remaining: 5, over: false });
    expect(textBudget("hello world", 5)).toEqual({ remaining: -6, over: true });
  });
});

describe("MultiLineTextAreas", () => {
  it("counts characters left and flags going over", () => {
    render(<MultiLineTextAreas limit={5} />);
    fireEvent.change(screen.getByLabelText("Notes"), { target: { value: "abc" } });
    expect(screen.getByRole("status").textContent).toContain("2 characters left");
    fireEvent.change(screen.getByLabelText("Notes"), { target: { value: "abcdefg" } });
    expect(screen.getByRole("alert").textContent).toContain("2 over the limit");
  });
});
