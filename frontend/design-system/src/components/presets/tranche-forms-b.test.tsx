import { FIXTURE_HEX_SHORTHAND } from "../../tokens/colors";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ColorPickers, parseHex } from "./color-pickers";
import { CommandPalettes, filterCommands } from "./command-palettes";
import { ComboBoxes, filterOptions } from "./combo-boxes";
import { DatePickers, isAllowedDate } from "./date-pickers";
import { FIXTURE_HEX_EXPANDED, FIXTURE_HEX_SAMPLE, FIXTURE_RED } from "../../tokens/colors";

describe("filterOptions", () => {
  it("keeps options containing the query, case-insensitively", () => {
    expect(filterOptions(["Berlin", "Bordeaux", "Tokyo"], "bo")).toEqual(["Bordeaux"]);
    expect(filterOptions(["a", "b"], "  ")).toEqual(["a", "b"]);
  });
});

describe("ComboBoxes", () => {
  it("narrows as you type and reports the chosen option", () => {
    const onSelect = vi.fn();
    render(<ComboBoxes onSelect={onSelect} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "bos" } });
    expect(screen.queryByRole("option", { name: "Tokyo" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "Boston" }));
    expect(onSelect).toHaveBeenCalledWith("Boston");
  });
});

describe("filterCommands", () => {
  it("requires every query word to appear in the label", () => {
    const cmds = [
      { id: "a", label: "Export as PDF" },
      { id: "b", label: "Export as CSV" },
    ];
    expect(filterCommands(cmds, "export pdf").map((c) => c.id)).toEqual(["a"]);
  });
});

describe("CommandPalettes", () => {
  it("runs the chosen command and clears the search", () => {
    const onRun = vi.fn();
    render(<CommandPalettes onRun={onRun} />);
    fireEvent.change(screen.getByLabelText("Search commands"), { target: { value: "share" } });
    fireEvent.click(screen.getByRole("option", { name: "Share link" }));
    expect(onRun).toHaveBeenCalledWith("share");
    expect((screen.getByLabelText("Search commands") as HTMLInputElement).value).toBe("");
  });
});

describe("parseHex", () => {
  it("accepts six-digit and shorthand hex, and rejects anything else", () => {
    expect(parseHex(FIXTURE_HEX_SAMPLE.toUpperCase())).toBe(FIXTURE_HEX_SAMPLE);
    expect(parseHex(FIXTURE_HEX_SHORTHAND)).toBe(FIXTURE_HEX_EXPANDED);
    expect(parseHex("blue")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
  });
});

describe("ColorPickers", () => {
  it("applies and reports a valid colour, and flags an invalid one without reporting it", () => {
    const onChange = vi.fn();
    render(<ColorPickers onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Brand colour"), { target: { value: FIXTURE_RED } });
    expect(onChange).toHaveBeenLastCalledWith(FIXTURE_RED);
    fireEvent.change(screen.getByLabelText("Brand colour"), { target: { value: "nope" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("isAllowedDate", () => {
  it("rejects impossible days and out-of-range dates", () => {
    expect(isAllowedDate("2026-02-28")).toBe(true);
    expect(isAllowedDate("2026-02-30")).toBe(false);
    expect(isAllowedDate("2026-05-01", "2026-01-01", "2026-04-30")).toBe(false);
    expect(isAllowedDate("2026-03-15", "2026-01-01", "2026-04-30")).toBe(true);
  });
});

describe("DatePickers", () => {
  it("reports a valid date and flags an out-of-range one", () => {
    const onChange = vi.fn();
    render(<DatePickers min="2026-01-01" max="2026-12-31" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: "2026-06-10" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-06-10");
    fireEvent.change(screen.getByLabelText("Start date"), { target: { value: "2027-01-01" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
