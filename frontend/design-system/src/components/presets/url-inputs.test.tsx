import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { URLInputs, isWebUrl } from "./url-inputs";

describe("URLInputs (research url-inputs.md)", () => {
  it("accepts only absolute http and https addresses", () => {
    expect(isWebUrl("https://example.org")).toBe(true);
    expect(isWebUrl("http://example.org/path")).toBe(true);
    expect(isWebUrl("a:")).toBe(false);
    expect(isWebUrl("ftp://example.org")).toBe(false);
    expect(isWebUrl("example.org")).toBe(false);
  });

  it("is a url field named by its label, with the url autocomplete token", () => {
    render(<URLInputs label="Website" />);
    const field = screen.getByLabelText("Website") as HTMLInputElement;
    expect(field.type).toBe("url");
    expect(field.getAttribute("autocomplete")).toBe("url");
    expect(field.getAttribute("autocapitalize")).toBe("off");
  });

  it("links the format hint, and the error text too when the address is invalid", () => {
    render(<URLInputs label="Website" />);
    const field = screen.getByLabelText("Website") as HTMLInputElement;
    const hint = document.getElementById(field.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toContain("https://example.org");
    fireEvent.change(field, { target: { value: "example.org" } });
    expect(screen.getByRole("alert").textContent).toContain("https://");
    expect(field.getAttribute("aria-describedby")).toContain(screen.getByRole("alert").id);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<URLInputs label="Website" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container url (min-width: 640px)");
    const root = container.querySelector("[data-url-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
