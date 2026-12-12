import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Listbox, type ListboxOption } from "./listbox";
import { activeOptionText, pressKeys, selectedOptionLabels } from "./a11y-helpers";

const opts: ListboxOption[] = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { value: "c", label: "Gamma" },
];

describe("a11y helpers on the listbox kernel", () => {
  it("ArrowDown moves the active descendant past the disabled option", () => {
    render(<Listbox label="Letters" options={opts} />);
    const box = screen.getByRole("listbox", { name: "Letters" });
    expect(activeOptionText(box)).toBe("Alpha");
    pressKeys(box, ["ArrowDown"]);
    expect(activeOptionText(box)).toBe("Gamma");
  });

  it("End then Enter selects the last option and reports it as the only selected label", () => {
    const onChange = vi.fn();
    render(<Listbox label="Letters" options={opts} onChange={onChange} />);
    const box = screen.getByRole("listbox", { name: "Letters" });
    pressKeys(box, ["End", "Enter"]);
    expect(onChange).toHaveBeenCalledWith("c");
    expect(selectedOptionLabels(box)).toEqual(["Gamma"]);
  });

  it("Home returns the active descendant to the first option", () => {
    render(<Listbox label="Letters" options={opts} />);
    const box = screen.getByRole("listbox", { name: "Letters" });
    pressKeys(box, ["End", "Home"]);
    expect(activeOptionText(box)).toBe("Alpha");
  });
});
