import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Fieldsets } from "./fieldsets";

// Research fieldsets.md: the group is named by its legend, disabling the group disables every control inside it, and a
// group with no fields states so. Loading and errors are announced in place of the group.

describe("Fieldsets (research fieldsets.md)", () => {
  it("is a group named by its legend that holds its fields", () => {
    render(<Fieldsets legend="Billing address" />);
    const group = screen.getByRole("group", { name: "Billing address" });
    expect(group.querySelector("input")).not.toBeNull();
  });

  it("disables every field inside a disabled group", () => {
    render(<Fieldsets legend="Billing address" disabled />);
    const group = screen.getByRole("group", { name: "Billing address" }) as HTMLFieldSetElement;
    expect(group.disabled).toBe(true);
    // The control inherits disabled from its fieldset: it has no disabled attribute of its own, but matches :disabled.
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.hasAttribute("disabled")).toBe(false);
    expect(input.matches(":disabled")).toBe(true);
  });

  it("accepts input in an enabled group", () => {
    render(<Fieldsets legend="Billing address" />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "1 High Street" } });
    expect(input.value).toBe("1 High Street");
  });

  it("states the empty state when there are no fields", () => {
    render(<Fieldsets legend="Notes">{null}</Fieldsets>);
    expect(screen.getByRole("group", { name: "Notes" }).textContent).toContain(
      "No fields in this group.",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("announces loading and errors instead of the group", () => {
    const { rerender } = render(<Fieldsets loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading fields…");
    rerender(<Fieldsets error="Fields unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Fields unavailable");
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Fieldsets />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container fieldsets (min-width: 640px)");
    const root = container.querySelector("[data-fieldsets-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
