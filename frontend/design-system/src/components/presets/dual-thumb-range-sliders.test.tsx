import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DualThumbRangeSliders } from "./dual-thumb-range-sliders";

describe("DualThumbRangeSliders (research dual-thumb-range-sliders.md)", () => {
  it("writes the selected bounds out as text so the range is readable without the track", () => {
    const { container } = render(<DualThumbRangeSliders defaultValue={[100, 500]} />);
    expect(container.querySelector("[data-range-summary]")?.textContent).toBe("100 to 500");
  });

  it("updates the written-out bounds and reports the new range when a thumb moves", () => {
    const onChange = vi.fn();
    const { container } = render(
      <DualThumbRangeSliders label="Amount" defaultValue={[100, 500]} onChange={onChange} />,
    );
    fireEvent.change(screen.getByLabelText("Amount minimum"), { target: { value: "200" } });
    expect(onChange).toHaveBeenLastCalledWith([200, 500]);
    expect(container.querySelector("[data-range-summary]")?.textContent).toBe("200 to 500");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DualThumbRangeSliders />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container dual-range (min-width: 640px)");
    const root = container.querySelector("[data-dual-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
