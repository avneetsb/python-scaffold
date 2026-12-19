import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormSections } from "./form-sections";

// Research form-sections.md: a section is a named region that states how many required fields are complete; the count
// follows its values; an empty section and a section with no required fields say so.

describe("FormSections (research form-sections.md)", () => {
  it("is a region named by its title that counts the completed required fields", () => {
    render(<FormSections title="Contact" required={["name", "email"]} values={{ name: "Ada" }} />);
    expect(screen.getByRole("region", { name: "Contact" })).toBeTruthy();
    expect(screen.getByText("1 of 2 required complete")).toBeTruthy();
  });

  it("updates the count when a required value is filled", () => {
    const { rerender } = render(
      <FormSections title="Contact" required={["name", "email"]} values={{ name: "Ada" }} />,
    );
    rerender(
      <FormSections
        title="Contact"
        required={["name", "email"]}
        values={{ name: "Ada", email: "ada@example.com" }}
      />,
    );
    expect(screen.getByText("2 of 2 required complete")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Contact" }).getAttribute("data-complete")).toBe(
      "true",
    );
  });

  it("marks an incomplete section and treats a blank value as missing", () => {
    render(<FormSections required={["name"]} values={{ name: "   " }} />);
    expect(screen.getByText("0 of 1 required complete")).toBeTruthy();
    expect(screen.getByRole("region").getAttribute("data-complete")).toBe("false");
  });

  it("states the empty state when the section has no fields", () => {
    render(<FormSections />);
    expect(screen.getByText("No fields in this section.")).toBeTruthy();
  });

  it("states that a section with no required fields has none to complete", () => {
    render(<FormSections required={[]} values={{}} />);
    expect(screen.getByText("No required fields.")).toBeTruthy();
  });

  it("announces loading and errors instead of the section", () => {
    const { rerender } = render(<FormSections loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading contact…");
    rerender(<FormSections error="Section unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Section unavailable");
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<FormSections />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container form-sections (min-width: 640px)");
    const root = container.querySelector("[data-form-sections-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
