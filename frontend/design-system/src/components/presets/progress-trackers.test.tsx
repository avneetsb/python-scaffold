import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProgressTrackers, currentStepIndex } from "./progress-trackers";

const STEPS = ["Placed", "Packed", "Shipped"];

describe("ProgressTrackers (research progress-trackers.md)", () => {
  it("bounds the current index to the list", () => {
    expect(currentStepIndex(-2, 3)).toBe(0);
    expect(currentStepIndex(9, 3)).toBe(2);
    expect(currentStepIndex(1.4, 3)).toBe(1);
    expect(currentStepIndex(0, 0)).toBe(-1);
  });

  it("marks the current stage and reads earlier stages as done and later ones as to do", () => {
    render(<ProgressTrackers steps={STEPS} current={1} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.getAttribute("data-state"))).toEqual([
      "done",
      "current",
      "todo",
    ]);
    expect(items[1]?.getAttribute("aria-current")).toBe("step");
    expect(items[0]?.getAttribute("aria-current")).toBeNull();
    expect(items[2]?.getAttribute("data-state-label")).toBe("To do");
  });

  it("moves the current mark when the current stage changes", () => {
    const { rerender } = render(<ProgressTrackers steps={STEPS} current={0} />);
    rerender(<ProgressTrackers steps={STEPS} current={2} />);
    expect(screen.getAllByRole("listitem")[2]?.getAttribute("aria-current")).toBe("step");
    expect(screen.getAllByRole("listitem")[0]?.getAttribute("data-state-label")).toBe("Done");
  });

  it("says so when there are no stages, and announces loading", () => {
    const { rerender } = render(<ProgressTrackers steps={[]} />);
    expect(screen.getByText("No stages yet.")).toBeTruthy();
    rerender(<ProgressTrackers steps={STEPS} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading progress…");
  });

  it("adapts to its container: the md rule lays the stages out in a row and the root is an inline-size container", () => {
    const { container } = render(<ProgressTrackers steps={STEPS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container progresstrack (min-width: 640px)");
    expect(style).toContain("flex-direction: row");
    const root = container.querySelector("[data-progress-tracker-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
