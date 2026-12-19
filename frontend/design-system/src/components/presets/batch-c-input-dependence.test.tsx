import { FIXTURE_HEX_SHORTHAND } from "../../tokens/colors";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CollapsibleSections } from "./collapsible-sections";
import { Cards } from "./cards";
import { CascadingDropdowns, childOptions } from "./cascading-dropdowns";
import { Chips } from "./chips";
import { ColorPickers, parseHex } from "./color-pickers";
import { ComboBoxes, filterOptions } from "./combo-boxes";
import { CommandPalettes } from "./command-palettes";
import { filterCommands } from "./command-palettes";
import {
  COLOR_PICKER_DEFAULT,
  FIXTURE_HEX_EXPANDED,
  FIXTURE_HEX_PICKER_INITIAL,
} from "../../tokens/colors";

// Batch C of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("Cards depends on its input", () => {
  it("shows the title and body it is given", () => {
    render(<Cards title="Roadmap" body="Q3 plan" />);
    expect(screen.getByRole("heading", { name: "Roadmap" })).toBeTruthy();
    expect(screen.getByText("Q3 plan")).toBeTruthy();
  });

  it("renders different output for different content", () => {
    const a = render(<Cards title="A" body="one" />).container.innerHTML;
    const b = render(<Cards title="B" body="two" />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("CascadingDropdowns depends on its input", () => {
  it("offers only the children of the parent it is given", () => {
    const tree = { Europe: ["Berlin", "Paris"], Asia: ["Tokyo"] };
    expect(childOptions(tree, "Europe")).toEqual(["Berlin", "Paris"]);
    expect(childOptions(tree, "Asia")).toEqual(["Tokyo"]);
    expect(childOptions(tree, "Africa")).toEqual([]);
  });

  it("renders different output for different trees", () => {
    const a = render(<CascadingDropdowns tree={{ X: ["x1"] }} />).container.innerHTML;
    const b = render(<CascadingDropdowns tree={{ Y: ["y1", "y2"] }} />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("Chips depends on its input", () => {
  it("reports the removed chip and the chips that remain", () => {
    const onRemove = vi.fn();
    render(<Chips items={["Open", "Urgent"]} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: /Open/ }));
    expect(onRemove).toHaveBeenCalledWith("Open", ["Urgent"]);
  });
});

describe("CollapsibleSections depends on its input", () => {
  it("reports the new open state on toggle", () => {
    const onToggle = vi.fn();
    render(<CollapsibleSections title="Notes" defaultOpen={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: /Notes/ }));
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it("uses the title it is given", () => {
    render(<CollapsibleSections title="Billing" />);
    expect(screen.getByText("Billing")).toBeTruthy();
  });
});

describe("ColorPickers depends on its input", () => {
  it("normalises valid hex and rejects invalid input", () => {
    expect(parseHex(FIXTURE_HEX_SHORTHAND.toUpperCase())).toBe(FIXTURE_HEX_EXPANDED);
    expect(parseHex(COLOR_PICKER_DEFAULT.toUpperCase())).toBe(COLOR_PICKER_DEFAULT);
    expect(parseHex("blue")).toBeNull();
  });

  it("starts from the colour it is given", () => {
    render(<ColorPickers initial={FIXTURE_HEX_PICKER_INITIAL} />);
    expect(screen.getByDisplayValue(FIXTURE_HEX_PICKER_INITIAL)).toBeTruthy();
  });
});

describe("ComboBoxes depends on its input", () => {
  it("narrows options to those containing the query", () => {
    expect(filterOptions(["Berlin", "Bordeaux", "Tokyo"], "bo")).toEqual(["Bordeaux"]);
    expect(filterOptions(["Berlin", "Tokyo"], "")).toEqual(["Berlin", "Tokyo"]);
  });

  it("reports the option chosen", () => {
    const onSelect = vi.fn();
    render(<ComboBoxes options={["Berlin", "Tokyo"]} onSelect={onSelect} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Tok" } });
    fireEvent.click(screen.getByText("Tokyo"));
    expect(onSelect).toHaveBeenCalledWith("Tokyo");
  });
});

describe("CommandPalettes depends on its input", () => {
  const commands = [
    { id: "save", label: "Save file" },
    { id: "saveAs", label: "Save as new file" },
    { id: "open", label: "Open folder" },
  ];

  it("keeps commands whose label contains every query word", () => {
    expect(filterCommands(commands, "save new").map((c) => c.id)).toEqual(["saveAs"]);
    expect(filterCommands(commands, "").map((c) => c.id)).toEqual(["save", "saveAs", "open"]);
  });

  it("renders different output for different commands", () => {
    const a = render(<CommandPalettes commands={[{ id: "a", label: "Alpha" }]} />).container
      .innerHTML;
    const b = render(<CommandPalettes commands={[{ id: "b", label: "Beta" }]} />).container
      .innerHTML;
    expect(a).not.toBe(b);
  });
});
