import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PercentageInputs, clampPercent } from "./percentage-inputs";

describe("PercentageInputs (research percentage-inputs.md)", () => {
  it("clamps to the closed range 0 to 100 and maps non-finite values to 0", () => {
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(42.5)).toBe(42.5);
    expect(clampPercent(250)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
  });

  it("names the field by its label and links the % suffix with aria-describedby", () => {
    render(<PercentageInputs label="Discount" />);
    const field = screen.getByLabelText("Discount") as HTMLInputElement;
    expect(field.getAttribute("inputmode")).toBe("decimal");
    const suffix = document.getElementById(field.getAttribute("aria-describedby") ?? "");
    expect(suffix?.textContent).toBe("percent");
  });

  it("reports the clamped value, never above 100", () => {
    const onChange = vi.fn();
    render(<PercentageInputs label="Discount" onChange={onChange} />);
    const field = screen.getByLabelText("Discount") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "150" } });
    expect(onChange).toHaveBeenLastCalledWith(100);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PercentageInputs label="Discount" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container percentage (min-width: 640px)");
    const root = container.querySelector("[data-percent-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
