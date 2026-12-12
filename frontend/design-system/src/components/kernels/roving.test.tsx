import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RovingGroup, nextRovingIndex } from "./roving";

describe("nextRovingIndex", () => {
  it("ArrowRight and ArrowDown advance, wrapping from last to first", () => {
    expect(nextRovingIndex(0, 3, "ArrowRight")).toBe(1);
    expect(nextRovingIndex(2, 3, "ArrowDown")).toBe(0);
  });

  it("ArrowLeft and ArrowUp retreat, wrapping from first to last", () => {
    expect(nextRovingIndex(0, 3, "ArrowLeft")).toBe(2);
    expect(nextRovingIndex(0, 3, "ArrowUp")).toBe(2);
  });

  it("Home and End jump to the ends", () => {
    expect(nextRovingIndex(1, 4, "Home")).toBe(0);
    expect(nextRovingIndex(1, 4, "End")).toBe(3);
  });

  it("a horizontal group ignores vertical arrows", () => {
    expect(nextRovingIndex(1, 3, "ArrowDown", "horizontal")).toBe(1);
    expect(nextRovingIndex(1, 3, "ArrowRight", "horizontal")).toBe(2);
  });

  it("a vertical group ignores horizontal arrows", () => {
    expect(nextRovingIndex(1, 3, "ArrowRight", "vertical")).toBe(1);
    expect(nextRovingIndex(1, 3, "ArrowDown", "vertical")).toBe(2);
  });

  it("returns -1 for an empty group", () => {
    expect(nextRovingIndex(0, 0, "ArrowDown")).toBe(-1);
  });
});

describe("RovingGroup", () => {
  it("gives exactly one item tabIndex 0 at first render", () => {
    render(
      <RovingGroup label="Tools">
        {[<button key="a">A</button>, <button key="b">B</button>, <button key="c">C</button>]}
      </RovingGroup>,
    );
    const stops = Array.from(document.querySelectorAll("[tabindex]")).filter(
      (el) => el.getAttribute("tabindex") === "0",
    );
    expect(stops).toHaveLength(1);
    expect(screen.getByRole("toolbar", { name: "Tools" })).toBeTruthy();
  });

  it("moves the single tab stop with ArrowRight", () => {
    render(
      <RovingGroup label="Tools">
        {[<button key="a">A</button>, <button key="b">B</button>]}
      </RovingGroup>,
    );
    const group = screen.getByRole("toolbar", { name: "Tools" });
    fireEvent.keyDown(group, { key: "ArrowRight" });
    const stops = Array.from(document.querySelectorAll("[tabindex='0']"));
    expect(stops).toHaveLength(1);
    expect(stops[0]?.textContent).toBe("B");
  });
});
