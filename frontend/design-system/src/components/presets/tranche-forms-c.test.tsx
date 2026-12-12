import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CascadingDropdowns, childOptions } from "./cascading-dropdowns";
import { DateRangePickers, isValidRange } from "./date-range-pickers";
import { MaskedInputs, applyMask } from "./masked-inputs";
import { TimePickers, isValidTime } from "./time-pickers";

describe("childOptions", () => {
  it("offers only the options of the chosen parent", () => {
    expect(childOptions({ A: ["x"], B: ["y"] }, "A")).toEqual(["x"]);
    expect(childOptions({ A: ["x"] }, "Z")).toEqual([]);
  });
});

describe("CascadingDropdowns", () => {
  it("offers cities only after a region is chosen and clears them when the region changes", () => {
    const onChange = vi.fn();
    render(<CascadingDropdowns onChange={onChange} />);
    const city = screen.getByLabelText("City") as HTMLSelectElement;
    expect(city.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Region"), { target: { value: "Asia" } });
    expect(city.disabled).toBe(false);
    fireEvent.change(city, { target: { value: "Seoul" } });
    expect(onChange).toHaveBeenLastCalledWith("Asia", "Seoul");
    fireEvent.change(screen.getByLabelText("Region"), { target: { value: "Europe" } });
    expect(onChange).toHaveBeenLastCalledWith("Europe", null);
  });
});

describe("isValidRange", () => {
  it("requires both dates and an end on or after the start", () => {
    expect(isValidRange("2026-01-01", "2026-01-05")).toBe(true);
    expect(isValidRange("2026-01-05", "2026-01-01")).toBe(false);
    expect(isValidRange("", "2026-01-01")).toBe(false);
  });
});

describe("DateRangePickers", () => {
  it("reports a valid range and flags a reversed one without reporting it", () => {
    const onChange = vi.fn();
    render(<DateRangePickers onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Start"), { target: { value: "2026-01-01" } });
    fireEvent.change(screen.getByLabelText("End"), { target: { value: "2026-01-05" } });
    expect(onChange).toHaveBeenLastCalledWith({ start: "2026-01-01", end: "2026-01-05" });
    fireEvent.change(screen.getByLabelText("End"), { target: { value: "2025-12-31" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("isValidTime", () => {
  it("accepts 24-hour HH:MM only", () => {
    expect(isValidTime("14:05")).toBe(true);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("9:30")).toBe(false);
    expect(isValidTime("12:60")).toBe(false);
  });
});

describe("TimePickers", () => {
  it("reports a valid time and flags an invalid one", () => {
    const onChange = vi.fn();
    render(<TimePickers onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "18:45" } });
    expect(onChange).toHaveBeenLastCalledWith("18:45");
    fireEvent.change(screen.getByLabelText("Start time"), { target: { value: "99:99" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("applyMask", () => {
  it("fills the mask with digits, inserting literals as it goes, and drops extra input", () => {
    expect(applyMask("5551234567", "(999) 999-9999")).toBe("(555) 123-4567");
    expect(applyMask("55", "(999) 999-9999")).toBe("(55");
    expect(applyMask("12ab34", "99-99")).toBe("12-34");
  });
});

describe("MaskedInputs", () => {
  it("formats the typed value to the mask and reports it", () => {
    const onChange = vi.fn();
    render(<MaskedInputs onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "5551234567" } });
    expect(onChange).toHaveBeenLastCalledWith("(555) 123-4567");
  });
});
