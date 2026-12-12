import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Overlay, nextFocusIndex, previousFocusIndex } from "./overlay";

describe("nextFocusIndex", () => {
  it("advances and wraps from the last element to the first", () => {
    expect(nextFocusIndex(0, 3)).toBe(1);
    expect(nextFocusIndex(2, 3)).toBe(0);
  });

  it("starts at the first element when nothing inside has focus", () => {
    expect(nextFocusIndex(-1, 3)).toBe(0);
  });

  it("returns -1 when there is nothing to focus", () => {
    expect(nextFocusIndex(0, 0)).toBe(-1);
  });
});

describe("previousFocusIndex", () => {
  it("moves back and wraps from the first element to the last", () => {
    expect(previousFocusIndex(2, 3)).toBe(1);
    expect(previousFocusIndex(0, 3)).toBe(2);
  });

  it("starts at the last element when nothing inside has focus", () => {
    expect(previousFocusIndex(-1, 3)).toBe(2);
  });

  it("returns -1 when there is nothing to focus", () => {
    expect(previousFocusIndex(0, 0)).toBe(-1);
  });
});

describe("Overlay", () => {
  it("renders its children inside a labelled dialog when open", () => {
    render(
      <Overlay open onClose={() => {}} label="Confirm">
        <button type="button">OK</button>
      </Overlay>,
    );
    const dialog = screen.getByRole("dialog", { name: "Confirm" });
    expect(dialog).toBeTruthy();
    expect(screen.getByRole("button", { name: "OK" })).toBeTruthy();
  });

  it("calls onClose when Escape is pressed inside the dialog", () => {
    const onClose = vi.fn();
    render(
      <Overlay open onClose={onClose} label="Confirm">
        <button type="button">OK</button>
      </Overlay>,
    );
    fireEvent.keyDown(screen.getByRole("dialog", { name: "Confirm" }), { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
