import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { KnobDialControls, clampKnob, knobAngle } from "./knob-dial-controls";

describe("KnobDialControls (research knob-dial-controls.md)", () => {
  it("clamps values to the range and maps non-finite values to the minimum", () => {
    expect(clampKnob(150, 0, 100)).toBe(100);
    expect(clampKnob(-5, 0, 100)).toBe(0);
    expect(clampKnob(Number.NaN, 0, 100)).toBe(0);
  });

  it("sweeps 270 degrees from -135 to +135 across the range", () => {
    expect(knobAngle(0, 0, 100)).toBe(-135);
    expect(knobAngle(50, 0, 100)).toBe(0);
    expect(knobAngle(100, 0, 100)).toBe(135);
  });

  it("is a labelled slider that exposes its value to assistive technology", () => {
    render(<KnobDialControls label="Volume" value={40} min={0} max={100} />);
    const knob = screen.getByRole("slider", { name: "Volume" });
    expect(knob.getAttribute("aria-valuenow")).toBe("40");
    expect(knob.getAttribute("aria-valuemin")).toBe("0");
    expect(knob.getAttribute("aria-valuemax")).toBe("100");
  });

  it("reports a clamped one-step change from the arrow keys", () => {
    const onChange = vi.fn();
    render(<KnobDialControls label="Volume" value={100} min={0} max={100} onChange={onChange} />);
    const knob = screen.getByRole("slider", { name: "Volume" });
    fireEvent.keyDown(knob, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith(100);
    fireEvent.keyDown(knob, { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith(99);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<KnobDialControls label="Volume" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container knob (min-width: 640px)");
    const root = container.querySelector("[data-knob-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
