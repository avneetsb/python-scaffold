import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PasswordFields, passwordStrength } from "./password-fields";

describe("PasswordFields (research password-fields.md)", () => {
  it("scores strength from length and character classes", () => {
    expect(passwordStrength("abc")).toBe(0);
    expect(passwordStrength("abcdefgh")).toBe(1);
    expect(passwordStrength("Abcdefghijkl")).toBe(3);
    expect(passwordStrength("Abcdefgh1!xyz")).toBe(4);
  });

  it("masks the value by default and the show button reveals it", () => {
    render(<PasswordFields label="Password" defaultValue="secret" />);
    const field = screen.getByLabelText("Password") as HTMLInputElement;
    expect(field.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(field.type).toBe("text");
    expect(screen.getByRole("button", { name: "Hide password" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("states the autocomplete token and turns off spellcheck and autocapitalize", () => {
    render(<PasswordFields label="Password" autoComplete="current-password" />);
    const field = screen.getByLabelText("Password") as HTMLInputElement;
    expect(field.getAttribute("autocomplete")).toBe("current-password");
    expect(field.getAttribute("spellcheck")).toBe("false");
    expect(field.getAttribute("autocapitalize")).toBe("none");
  });

  it("reports strength as text advice, not a pass or fail rule", () => {
    render(<PasswordFields label="Password" defaultValue="" />);
    expect(screen.getByText("Strength: not set")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PasswordFields label="Password" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container password (min-width: 640px)");
    const root = container.querySelector("[data-password-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
