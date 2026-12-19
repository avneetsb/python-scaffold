import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AutocompleteInputs } from "./autocomplete-inputs";

describe("AutocompleteInputs (research autocomplete-inputs.md)", () => {
  it("ties the field to its listbox and the field is named by its label", () => {
    render(<AutocompleteInputs label="Assignee" />);
    const field = screen.getByLabelText("Assignee") as HTMLInputElement;
    expect(field.getAttribute("aria-autocomplete")).toBe("list");
    expect(field.getAttribute("aria-controls")).toBeTruthy();
    expect(screen.getByRole("listbox", { name: "Assignee suggestions" })).toBeTruthy();
  });

  it("shows matches while typing and none for an empty query", () => {
    render(<AutocompleteInputs label="Assignee" />);
    const field = screen.getByLabelText("Assignee") as HTMLInputElement;
    expect(field.getAttribute("aria-expanded")).toBe("false");
    fireEvent.change(field, { target: { value: "Al" } });
    expect(field.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "Alice" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Alan" })).toBeTruthy();
  });

  it("selects only on a manual choice, never on focus", () => {
    const onSelect = vi.fn();
    render(<AutocompleteInputs label="Assignee" onSelect={onSelect} />);
    const field = screen.getByLabelText("Assignee") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "Ali" } });
    fireEvent.focus(screen.getByRole("button", { name: "Alice" }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Alice" }));
    expect(onSelect).toHaveBeenLastCalledWith("Alice");
    expect(field.value).toBe("Alice");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<AutocompleteInputs label="Assignee" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container autocomplete (min-width: 640px)");
    const root = container.querySelector("[data-autocomplete-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
