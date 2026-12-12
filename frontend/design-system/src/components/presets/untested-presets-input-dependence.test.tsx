import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HorizontalRules } from "./horizontal-rules";
import { RangeSliders } from "./range-sliders";

// Presets that had no test importing them (ADR-0014). Each assertion depends on the supplied input.

describe("RangeSliders depends on its input", () => {
  it("shows the bounds it is given", () => {
    render(<RangeSliders label="Price" defaultValue={[10, 60]} />);
    expect((screen.getByLabelText("Price minimum") as HTMLInputElement).value).toBe("10");
    expect((screen.getByLabelText("Price maximum") as HTMLInputElement).value).toBe("60");
  });

  it("reports a changed low bound with the current high bound", () => {
    const onChange = vi.fn();
    render(<RangeSliders label="Price" defaultValue={[10, 60]} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Price minimum"), { target: { value: "25" } });
    expect(onChange).toHaveBeenLastCalledWith([25, 60]);
  });

  it("renders different output for different bounds", () => {
    const a = render(<RangeSliders label="Price" defaultValue={[10, 60]} />).container.innerHTML;
    const b = render(<RangeSliders label="Price" defaultValue={[30, 90]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("HorizontalRules depends on its input", () => {
  it("insets the rule only when asked", () => {
    const plain = render(<HorizontalRules />).container.querySelector("hr");
    const inset = render(<HorizontalRules inset />).container.querySelector("hr");
    expect(plain?.className).toBe("");
    expect(inset?.style.marginInline).toBe("var(--ds-space-4)");
  });
});
