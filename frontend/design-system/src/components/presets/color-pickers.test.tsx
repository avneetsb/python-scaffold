import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ColorPickers, parseHex } from "./color-pickers";

describe("ColorPickers (research color-pickers.md)", () => {
  it("normalises hex to lower-case #rrggbb and expands the shorthand form", () => {
    expect(parseHex("#2563EB")).toBe("#2563eb");
    expect(parseHex("#abc")).toBe("#aabbcc");
    expect(parseHex("  #1a2b3c ")).toBe("#1a2b3c");
    expect(parseHex("blue")).toBeNull();
    expect(parseHex("#12345")).toBeNull();
  });

  it("names the colour field by its label and flags an invalid entry", () => {
    render(<ColorPickers label="Brand colour" />);
    const field = screen.getByLabelText(/Brand colour/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "#zzz" } });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toContain("six-digit hex colour");
  });

  it("reports and applies only a valid colour", () => {
    const onChange = vi.fn();
    const { container } = render(<ColorPickers label="Brand colour" onChange={onChange} />);
    const field = screen.getByLabelText(/Brand colour/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "bad" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: "#FF8800" } });
    expect(onChange).toHaveBeenLastCalledWith("#ff8800");
    expect(container.querySelector("[data-color]")?.getAttribute("data-color")).toBe("#ff8800");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ColorPickers label="Brand colour" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container color (min-width: 640px)");
    const root = container.querySelector("[data-color-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
