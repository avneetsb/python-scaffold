import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Listbox, nextOptionIndex, type ListboxOption } from "./listbox";

const opts: ListboxOption[] = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta", disabled: true },
  { value: "c", label: "Gamma" },
  { value: "d", label: "Delta" },
];

describe("nextOptionIndex", () => {
  it("ArrowDown moves to the next enabled option and skips disabled ones", () => {
    expect(nextOptionIndex(0, opts, "ArrowDown")).toBe(2);
  });

  it("ArrowDown at the last option stays there (no wrap, per APG)", () => {
    expect(nextOptionIndex(3, opts, "ArrowDown")).toBe(3);
  });

  it("ArrowUp moves to the previous enabled option and skips disabled ones", () => {
    expect(nextOptionIndex(2, opts, "ArrowUp")).toBe(0);
  });

  it("ArrowUp at the first option stays there", () => {
    expect(nextOptionIndex(0, opts, "ArrowUp")).toBe(0);
  });

  it("Home and End jump to the first and last enabled options", () => {
    expect(nextOptionIndex(2, opts, "Home")).toBe(0);
    expect(nextOptionIndex(0, opts, "End")).toBe(3);
  });

  it("returns the current index for a non-navigation key", () => {
    expect(nextOptionIndex(2, opts, "a")).toBe(2);
  });

  it("returns -1 when every option is disabled", () => {
    expect(nextOptionIndex(0, [{ value: "x", label: "X", disabled: true }], "ArrowDown")).toBe(-1);
  });
});

describe("Listbox", () => {
  it("renders role listbox with option roles and aria-selected on the value", () => {
    render(<Listbox label="Fruit" options={opts} value="c" onChange={() => {}} />);
    expect(screen.getByRole("listbox", { name: "Fruit" })).toBeTruthy();
    expect(screen.getAllByRole("option")).toHaveLength(4);
    expect(screen.getByRole("option", { name: "Gamma" }).getAttribute("aria-selected")).toBe(
      "true",
    );
  });

  it("Enter selects the active option and calls onChange", () => {
    const onChange = vi.fn();
    render(<Listbox label="Fruit" options={opts} onChange={onChange} />);
    const box = screen.getByRole("listbox", { name: "Fruit" });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("a disabled option cannot be selected by click", () => {
    const onChange = vi.fn();
    render(<Listbox label="Fruit" options={opts} onChange={onChange} />);
    fireEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("points aria-activedescendant at the active option", () => {
    render(<Listbox label="Fruit" options={opts} />);
    const box = screen.getByRole("listbox", { name: "Fruit" });
    const active = box.getAttribute("aria-activedescendant");
    expect(active).toBeTruthy();
    expect(document.getElementById(active ?? "")?.textContent).toBe("Alpha");
  });
});
