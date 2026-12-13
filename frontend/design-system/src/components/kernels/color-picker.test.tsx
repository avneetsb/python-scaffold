import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ColorPicker, isValidHex } from "./color-picker";

describe("isValidHex", () => {
  it("accepts #rgb and #rrggbb and rejects other text", () => {
    expect(isValidHex("#6366f1")).toBe(true);
    expect(isValidHex("#fff")).toBe(true);
    expect(isValidHex("indigo")).toBe(false);
    expect(isValidHex("#12345")).toBe(false);
  });
});

describe("ColorPicker", () => {
  it("reports a valid colour through onChange and shows its contrast on white", () => {
    const onChange = vi.fn();
    render(<ColorPicker label="Brand" value="#000000" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "#123456" } });
    expect(onChange).toHaveBeenCalledWith("#123456");
    expect(document.querySelector("[data-contrast]")?.getAttribute("data-contrast")).toBe(
      "aa-text",
    );
  });

  it("marks invalid input with aria-invalid and an alert, and does not report it", () => {
    const onChange = vi.fn();
    render(<ColorPicker label="Brand" value="#000000" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "not-a-colour" } });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("six-digit hex colour");
    expect(onChange).not.toHaveBeenCalled();
  });
});
