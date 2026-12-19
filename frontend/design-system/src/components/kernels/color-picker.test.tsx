import { COLOR_WHITE } from "../../tokens/colors";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ColorPicker, isValidHex } from "./color-picker";
import { COLOR_BLACK, COLOR_BRAND_500, FIXTURE_HEX_INPUT } from "../../tokens/colors";

describe("isValidHex", () => {
  it("accepts #rgb and #rrggbb and rejects other text", () => {
    expect(isValidHex(COLOR_BRAND_500)).toBe(true);
    expect(isValidHex(COLOR_WHITE)).toBe(true);
    expect(isValidHex("indigo")).toBe(false);
    expect(isValidHex("#12345")).toBe(false);
  });
});

describe("ColorPicker", () => {
  it("reports a valid colour through onChange and shows its contrast on white", () => {
    const onChange = vi.fn();
    render(<ColorPicker label="Brand" value={COLOR_BLACK} onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: FIXTURE_HEX_INPUT } });
    expect(onChange).toHaveBeenCalledWith(FIXTURE_HEX_INPUT);
    expect(document.querySelector("[data-contrast]")?.getAttribute("data-contrast")).toBe(
      "aa-text",
    );
  });

  it("marks invalid input with aria-invalid and an alert, and does not report it", () => {
    const onChange = vi.fn();
    render(<ColorPicker label="Brand" value={COLOR_BLACK} onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "not-a-colour" } });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("six-digit hex colour");
    expect(onChange).not.toHaveBeenCalled();
  });
});
