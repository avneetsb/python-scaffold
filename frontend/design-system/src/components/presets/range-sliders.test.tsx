import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RangeSliders } from "./range-sliders";

describe("RangeSliders (research range-sliders.md)", () => {
  it("has a minimum and a maximum control named from the label", () => {
    render(<RangeSliders label="Price range" />);
    expect(screen.getByLabelText("Price range minimum")).toBeTruthy();
    expect(screen.getByLabelText("Price range maximum")).toBeTruthy();
  });

  it("keeps the minimum at or below the maximum and reports the range", () => {
    const onChange = vi.fn();
    render(
      <RangeSliders
        label="Price range"
        min={0}
        max={100}
        defaultValue={[10, 90]}
        onChange={onChange}
      />,
    );
    fireEvent.change(screen.getByLabelText("Price range minimum"), { target: { value: "95" } });
    expect(onChange).toHaveBeenLastCalledWith([90, 90]);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RangeSliders label="Price range" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container range (min-width: 640px)");
    const root = container.querySelector("[data-range-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
