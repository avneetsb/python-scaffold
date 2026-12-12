import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PhoneNumberInputs, formatUsPhone } from "./phone-number-inputs";

describe("PhoneNumberInputs (research phone-number-inputs.md)", () => {
  it("formats up to ten digits as (XXX) XXX-XXXX", () => {
    expect(formatUsPhone("4155551234")).toBe("(415) 555-1234");
    expect(formatUsPhone("415")).toBe("415");
    expect(formatUsPhone("41555512349999")).toBe("(415) 555-1234");
  });

  it("is a tel field named by its label with a national autocomplete token", () => {
    render(<PhoneNumberInputs label="Phone number" />);
    const field = screen.getByLabelText("Phone number") as HTMLInputElement;
    expect(field.type).toBe("tel");
    expect(field.getAttribute("autocomplete")).toBe("tel-national");
  });

  it("reports the value as digits only", () => {
    const onChange = vi.fn();
    render(<PhoneNumberInputs label="Phone number" onChange={onChange} />);
    const field = screen.getByLabelText("Phone number") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "(415) 555-1234" } });
    expect(onChange).toHaveBeenLastCalledWith("4155551234");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PhoneNumberInputs label="Phone number" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container phone (min-width: 640px)");
    const root = container.querySelector("[data-phone-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
