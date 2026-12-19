import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NumericSteppers } from "./numeric-steppers";

/** Behaviour: each press moves the value by one step, the bounds hold, and the limit buttons disable. */
describe("NumericSteppers behaviour", () => {
  it("steps the value up and reports each change", () => {
    const onChange = vi.fn();
    render(<NumericSteppers label="Quantity" defaultValue={3} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "increase" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect((screen.getByLabelText("Quantity") as HTMLInputElement).value).toBe("4");
  });

  it("holds the maximum and disables increase there", () => {
    render(<NumericSteppers label="Quantity" defaultValue={2} min={0} max={2} />);
    expect((screen.getByRole("button", { name: "increase" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByLabelText("Quantity") as HTMLInputElement).value).toBe("2");
  });

  it("holds the minimum and disables decrease there", () => {
    render(<NumericSteppers label="Quantity" defaultValue={0} min={0} max={5} />);
    expect((screen.getByRole("button", { name: "decrease" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<NumericSteppers label="Quantity" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container stepper (min-width: 640px)");
    const root = container.querySelector("[data-stepper-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
