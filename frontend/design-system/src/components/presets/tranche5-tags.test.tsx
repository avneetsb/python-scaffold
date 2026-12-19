import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Chips } from "./chips";
import { LoadingSpinners } from "./loading-spinners";
import { SteppedProgressBars, completedSteps } from "./stepped-progress-bars";
import { Tags, normaliseTag } from "./tags";

describe("normaliseTag", () => {
  it("trims, lower-cases, and rejects empty or duplicate tags", () => {
    expect(normaliseTag("  Urgent ", ["design"])).toBe("urgent");
    expect(normaliseTag("   ", [])).toBeNull();
    expect(normaliseTag("Design", ["design"])).toBeNull();
  });
});

describe("Tags", () => {
  it("adds a normalised tag on Enter and reports the full set", () => {
    const onChange = vi.fn();
    render(<Tags initial={["design"]} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Add tag"), { target: { value: "  Review " } });
    fireEvent.keyDown(screen.getByLabelText("Add tag"), { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["design", "review"]);
  });

  it("removes one tag and reports the rest", () => {
    const onChange = vi.fn();
    render(<Tags initial={["a", "b"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove a" }));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });
});

describe("Chips", () => {
  it("removes a filter and reports what remains", () => {
    const onRemove = vi.fn();
    render(<Chips items={["Open", "Closed"]} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter Open" }));
    expect(onRemove).toHaveBeenCalledWith("Open", ["Closed"]);
  });
});

describe("SteppedProgressBars", () => {
  it("clamps completed steps to the step list", () => {
    expect(completedSteps(-2, 4)).toBe(0);
    expect(completedSteps(9, 4)).toBe(4);
    expect(completedSteps(2.6, 4)).toBe(3);
  });

  it("marks completed and upcoming steps and states the count", () => {
    const { container } = render(<SteppedProgressBars steps={["A", "B", "C"]} done={2} />);
    expect(container.querySelector('[data-state="complete"]')?.textContent).toBe("A");
    expect(screen.getByText("2 of 3 complete")).toBeInTheDocument();
  });
});

describe("LoadingSpinners", () => {
  it("announces busy work and renders nothing when idle", () => {
    const { container, rerender } = render(<LoadingSpinners label="Fetching" />);
    expect(screen.getByRole("status").getAttribute("aria-busy")).toBe("true");
    rerender(<LoadingSpinners busy={false} />);
    expect(container.firstChild).toBeNull();
  });
});
