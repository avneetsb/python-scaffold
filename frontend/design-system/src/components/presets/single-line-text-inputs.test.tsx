import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SingleLineTextInputs } from "./single-line-text-inputs";

describe("SingleLineTextInputs (research single-line-text-inputs.md)", () => {
  it("shows a visible label and the field is named by it", () => {
    render(<SingleLineTextInputs label="Project name" />);
    expect(screen.getByLabelText("Project name")).toBeTruthy();
  });

  it("reports the typed value and a live character count", () => {
    render(<SingleLineTextInputs label="Project name" maxLength={10} />);
    const field = screen.getByLabelText("Project name") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "abc" } });
    expect(field.value).toBe("abc");
    expect(document.querySelector("[data-char-count]")?.textContent).toBe("3/10");
  });

  it("states the autocomplete purpose and the 16 px font", () => {
    render(<SingleLineTextInputs label="Name" autoComplete="name" />);
    const field = screen.getByLabelText("Name") as HTMLInputElement;
    expect(field.getAttribute("autocomplete")).toBe("name");
    expect(field.style.fontSize).toBe("16px");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SingleLineTextInputs label="Name" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container single-line (min-width: 640px)");
    const root = container.querySelector("[data-single-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
