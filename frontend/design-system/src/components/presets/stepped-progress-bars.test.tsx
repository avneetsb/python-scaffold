import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SteppedProgressBars, completedSteps } from "./stepped-progress-bars";

describe("SteppedProgressBars (research stepped-progress-bars.md)", () => {
  it("clamps completed steps to the step list", () => {
    expect(completedSteps(-2, 4)).toBe(0);
    expect(completedSteps(9, 4)).toBe(4);
    expect(completedSteps(2.6, 4)).toBe(3);
  });

  it("is a named list whose completed steps are marked and whose next step is current", () => {
    const { container } = render(<SteppedProgressBars steps={["A", "B", "C"]} done={2} />);
    expect(screen.getByRole("list", { name: "Checkout progress" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(container.querySelector('[data-state="complete"]')?.textContent).toBe("A");
    expect(container.querySelector('[aria-current="step"]')?.textContent).toBe("C");
  });

  it("states the count of completed steps in words", () => {
    render(<SteppedProgressBars steps={["A", "B", "C"]} done={2} />);
    expect(screen.getByText("2 of 3 complete")).toBeTruthy();
  });

  it("marks no step current once every step is complete", () => {
    const { container } = render(<SteppedProgressBars steps={["A", "B"]} done={2} />);
    expect(container.querySelector('[aria-current="step"]')).toBeNull();
  });

  it("says so when there are no steps", () => {
    render(<SteppedProgressBars steps={[]} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByText("No steps to show.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<SteppedProgressBars />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container stepper (min-width: 640px)");
    const root = container.querySelector("[data-stepped-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
