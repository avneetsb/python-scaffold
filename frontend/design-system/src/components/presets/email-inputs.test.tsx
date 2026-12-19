import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EmailInputs } from "./email-inputs";

describe("EmailInputs (research email-inputs.md)", () => {
  it("is an email field named by its label with the email autocomplete token and a 254 character limit", () => {
    render(<EmailInputs label="Email address" />);
    const field = screen.getByLabelText("Email address") as HTMLInputElement;
    expect(field.type).toBe("email");
    expect(field.getAttribute("autocomplete")).toBe("email");
    expect(field.maxLength).toBe(254);
    expect(field.getAttribute("spellcheck")).toBe("false");
  });

  it("shows no error for a valid address and a text error for an invalid one", () => {
    render(<EmailInputs label="Email address" />);
    const field = screen.getByLabelText("Email address") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "name@example.com" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.change(field, { target: { value: "name@" } });
    expect(screen.getByRole("alert").textContent).toContain("name@example.com");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<EmailInputs label="Email address" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container email (min-width: 640px)");
    const root = container.querySelector("[data-email-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
