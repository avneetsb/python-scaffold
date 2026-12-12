import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MaskedInputs, applyMask } from "./masked-inputs";

describe("MaskedInputs (research masked-inputs.md)", () => {
  it("applies the mask to digits and drops extra input", () => {
    expect(applyMask("4155551234", "(999) 999-9999")).toBe("(415) 555-1234");
    expect(applyMask("41555512349999", "(999) 999-9999")).toBe("(415) 555-1234");
    expect(applyMask("", "(999) 999-9999")).toBe("");
  });

  it("names the field by its visible label and links the format hint with aria-describedby", () => {
    render(<MaskedInputs label="Phone" />);
    const field = screen.getByLabelText("Phone") as HTMLInputElement;
    const hint = document.getElementById(field.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toBe("Format: (###) ###-####");
  });

  it("reports the masked value on each change", () => {
    const onChange = vi.fn();
    render(<MaskedInputs label="Phone" onChange={onChange} />);
    const field = screen.getByLabelText("Phone") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "4155551234" } });
    expect(field.value).toBe("(415) 555-1234");
    expect(onChange).toHaveBeenLastCalledWith("(415) 555-1234");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MaskedInputs label="Phone" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container masked (min-width: 640px)");
    const root = container.querySelector("[data-masked-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
