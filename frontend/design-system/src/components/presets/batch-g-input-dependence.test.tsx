import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { applyMask } from "./masked-inputs";
import { KeyValueLists, displayValue } from "./key-value-lists";
import { LikeUpvoteCounters, toggledCount } from "./like-upvote-counters";
import { LoadMoreButtons } from "./load-more-buttons";
import { LoadingSpinners } from "./loading-spinners";
import { KPICards, kpiChange } from "./kpi-cards";
import { KnobDialControls, clampKnob, knobAngle } from "./knob-dial-controls";

// Batch G of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("applyMask depends on its input", () => {
  it("fills each digit slot and keeps the mask's literals", () => {
    expect(applyMask("12345", "999-99")).toBe("123-45");
    expect(applyMask("9", "999-99")).toBe("9");
  });
});

describe("KeyValueLists depends on its input", () => {
  it("marks a missing value with a dash", () => {
    expect(displayValue(null)).toBe("—");
    expect(displayValue("  ")).toBe("—");
    expect(displayValue("Team")).toBe("Team");
  });

  it("shows the entries it is given", () => {
    render(<KeyValueLists entries={[{ key: "Region", value: "EU" }]} />);
    expect(screen.getByText("Region")).toBeTruthy();
    expect(screen.getByText("EU")).toBeTruthy();
  });
});

describe("KnobDialControls depends on its input", () => {
  it("clamps the value into range", () => {
    expect(clampKnob(150, 0, 100)).toBe(100);
    expect(clampKnob(Number.NaN, 0, 100)).toBe(0);
  });

  it("sweeps from -135 to +135 degrees across the range", () => {
    expect(knobAngle(0, 0, 100)).toBe(-135);
    expect(knobAngle(50, 0, 100)).toBe(0);
    expect(knobAngle(100, 0, 100)).toBe(135);
  });

  it("renders different output for different values", () => {
    const a = render(<KnobDialControls value={10} />).container.innerHTML;
    const b = render(<KnobDialControls value={90} />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("KPICards depends on its input", () => {
  it("computes a signed whole-percentage change", () => {
    expect(kpiChange(110, 100)).toEqual({ percent: 10, direction: "up" });
    expect(kpiChange(90, 100)).toEqual({ percent: -10, direction: "down" });
    expect(kpiChange(5, 0)).toEqual({ percent: null, direction: "flat" });
  });

  it("renders different output for different figures", () => {
    const a = render(<KPICards label="Sales" />).container.innerHTML;
    const b = render(<KPICards label="Churn" />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("LikeUpvoteCounters depends on its input", () => {
  it("adds one on like and removes one on unlike, never below zero", () => {
    expect(toggledCount(3, false)).toEqual({ count: 4, liked: true });
    expect(toggledCount(3, true)).toEqual({ count: 2, liked: false });
    expect(toggledCount(0, true)).toEqual({ count: 0, liked: false });
  });

  it("reports the toggled count it started from", () => {
    const onToggle = vi.fn();
    render(<LikeUpvoteCounters initialCount={4} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onToggle).toHaveBeenCalledWith(true, 5);
  });
});

describe("LoadMoreButtons depends on its input", () => {
  it("offers the button only while there is more to load", () => {
    render(<LoadMoreButtons hasMore={false} />);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it("requests the next page when there is more", () => {
    const loadPage = vi.fn();
    render(<LoadMoreButtons hasMore loadPage={loadPage} />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(loadPage).toHaveBeenCalledTimes(1);
  });
});

describe("LoadingSpinners depends on its input", () => {
  it("is announced only while busy", () => {
    expect(render(<LoadingSpinners busy={false} />).container.innerHTML).toBe("");
    render(<LoadingSpinners busy label="Saving" />);
    expect(screen.getByRole("status", { name: "Saving" })).toBeTruthy();
  });
});
