import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CurrencyInputs, formatCurrency } from "./currency-inputs";

describe("CurrencyInputs (research currency-inputs.md)", () => {
  it("formats an amount with two decimals and thousands separators", () => {
    expect(formatCurrency(1234.5, "USD")).toBe("$1,234.50");
  });

  it("names the field by its label and links the currency hint with aria-describedby", () => {
    render(<CurrencyInputs label="Amount" currency="EUR" />);
    const field = screen.getByLabelText("Amount") as HTMLInputElement;
    const hint = document.getElementById(field.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toBe("Amount in EUR");
    expect(field.getAttribute("inputmode")).toBe("decimal");
  });

  it("reports the typed amount as a number", () => {
    const onChange = vi.fn();
    render(<CurrencyInputs label="Amount" onChange={onChange} />);
    const field = screen.getByLabelText("Amount") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "$1,250.75" } });
    expect(onChange).toHaveBeenLastCalledWith(1250.75);
  });

  it("applies the formatted display on blur", () => {
    render(<CurrencyInputs label="Amount" defaultValue={42} />);
    const field = screen.getByLabelText("Amount") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "42.5" } });
    fireEvent.blur(field);
    expect(field.value).toBe("$42.50");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CurrencyInputs label="Amount" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container currency (min-width: 640px)");
    const root = container.querySelector("[data-currency-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
