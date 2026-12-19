import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Combobox, filterOptions } from "./combobox";
import type { ListboxOption } from "./listbox";

const opts: ListboxOption[] = [
  { value: "a", label: "Alpha" },
  { value: "al", label: "Almond", disabled: true },
  { value: "b", label: "Beta" },
];

describe("filterOptions", () => {
  it("matches labels containing the query, case-insensitively", () => {
    expect(filterOptions(opts, "AL").map((o) => o.value)).toEqual(["a", "al"]);
  });

  it("an empty query keeps every option", () => {
    expect(filterOptions(opts, "  ")).toHaveLength(3);
  });
});

describe("Combobox", () => {
  it("typing filters the popup and opens it", () => {
    render(<Combobox label="Greek" options={opts} />);
    const input = screen.getByRole("combobox", { name: "Greek" });
    fireEvent.change(input, { target: { value: "be" } });
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Beta"]);
  });

  it("ArrowDown opens the popup and activates the first enabled option", () => {
    render(<Combobox label="Greek" options={opts} />);
    const input = screen.getByRole("combobox", { name: "Greek" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-expanded")).toBe("true");
    const active = input.getAttribute("aria-activedescendant");
    expect(active).toBeTruthy();
    expect(document.getElementById(active ?? "")?.textContent).toBe("Alpha");
  });

  it("Enter selects the active option, fills the input and closes the popup", () => {
    const onSelect = vi.fn();
    render(<Combobox label="Greek" options={opts} onSelect={onSelect} />);
    const input = screen.getByRole("combobox", { name: "Greek" }) as HTMLInputElement;
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("a");
    expect(input.value).toBe("Alpha");
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("Escape closes the popup without selecting", () => {
    const onSelect = vi.fn();
    render(<Combobox label="Greek" options={opts} onSelect={onSelect} />);
    const input = screen.getByRole("combobox", { name: "Greek" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(onSelect).not.toHaveBeenCalled();
  });
});
