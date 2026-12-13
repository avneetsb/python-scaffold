import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StepperWizards, clampStep } from "./stepper-wizards";

describe("StepperWizards (research stepper-wizards.md)", () => {
  it("bounds the step to the list", () => {
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(7, 3)).toBe(2);
    expect(clampStep(Number.NaN, 3)).toBe(0);
  });

  it("moves forward and back, reports each step, and disables the ends", () => {
    const onStepChange = vi.fn();
    render(<StepperWizards steps={["Details", "Review", "Confirm"]} onStepChange={onStepChange} />);
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(screen.getAllByRole("listitem")[0]?.textContent).toBe("✓ Details");
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it("marks the current step and the steps already completed", () => {
    render(<StepperWizards steps={["A", "B", "C"]} defaultStep={1} />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]?.getAttribute("aria-current")).toBe("step");
    expect(items[0]?.getAttribute("data-complete")).toBe("true");
    expect(items[2]?.getAttribute("data-complete")).toBe("false");
  });

  it("blocks Next while the current step is invalid and says why", () => {
    const onStepChange = vi.fn();
    render(<StepperWizards steps={["A", "B"]} invalid onStepChange={onStepChange} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("alert").textContent).toBe("Complete this step before continuing.");
    expect(onStepChange).not.toHaveBeenCalled();
  });

  it("says so when there are no steps, and announces loading", () => {
    const { rerender } = render(<StepperWizards steps={[]} />);
    expect(screen.getByText("No steps to show.")).toBeTruthy();
    rerender(<StepperWizards steps={["A"]} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading steps…");
  });

  it("adapts to its container: the md rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<StepperWizards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container stepper (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-stepper-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
