import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PINOTPInputs, pinDigits, pinState } from "./pin-otp-inputs";

// PIN/OTP input (ADR-0014, tranche 2 form input): pure digit contract plus behaviour through the control.

describe("pinDigits / pinState", () => {
  it("keeps digits only and caps the length", () => {
    expect(pinDigits("12a3-4567", 6)).toBe("123456");
  });

  it("reports filled count and completeness", () => {
    expect(pinState("12", 4)).toEqual({ digits: "12", filled: 2, complete: false });
    expect(pinState("1234", 4)).toEqual({ digits: "1234", filled: 4, complete: true });
  });
});

describe("PINOTPInputs", () => {
  it("rejects non-digit input and reports only digits to onChange", () => {
    const onChange = vi.fn();
    render(<PINOTPInputs length={4} onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "1a2" } });
    expect(onChange).toHaveBeenLastCalledWith("12");
  });

  it("caps input at the configured length", () => {
    const onChange = vi.fn();
    render(<PINOTPInputs length={3} onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "98765" } });
    expect(onChange).toHaveBeenLastCalledWith("987");
  });

  it("announces progress and completion from its value", () => {
    const { rerender } = render(<PINOTPInputs length={4} value="12" />);
    expect(screen.getByText("2 of 4 digits entered.")).toBeTruthy();
    rerender(<PINOTPInputs length={4} value="1234" />);
    expect(screen.getByText("Complete: 4 digits entered.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PINOTPInputs label="PIN" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container pin-otp (min-width: 640px)");
    const root = container.querySelector("[data-pin-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
