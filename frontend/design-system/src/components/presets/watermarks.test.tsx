import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Watermarks, watermarkOpacity } from "./watermarks";

describe("Watermarks (research watermarks.md)", () => {
  it("is hidden from assistive technology and states its bounded opacity", () => {
    const { container } = render(<Watermarks text="DRAFT" opacity={0.9} />);
    const el = container.querySelector("[data-opacity]");
    expect(el?.getAttribute("aria-hidden")).toBe("true");
    expect(el?.getAttribute("data-opacity")).toBe("0.5");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("shows the text it is given and changes with the opacity given", () => {
    const { container, rerender } = render(<Watermarks text="DRAFT" opacity={0.2} />);
    expect(container.textContent).toContain("DRAFT");
    expect(container.querySelector("[data-opacity]")?.getAttribute("data-opacity")).toBe("0.2");
    rerender(<Watermarks text="FINAL" opacity={0.2} />);
    expect(container.textContent).toContain("FINAL");
  });

  it("renders nothing when there is no text", () => {
    const { container } = render(<Watermarks text="  " />);
    expect(container.innerHTML).toBe("");
  });

  it("keeps opacity between 0.05 and 0.5", () => {
    expect(watermarkOpacity(0)).toBe(0.05);
    expect(watermarkOpacity(0.9)).toBe(0.5);
    expect(watermarkOpacity(Number.NaN)).toBe(0.1);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Watermarks />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container watermark (min-width: 640px)");
    const root = container.querySelector("[data-watermark-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(screen.getByText("DRAFT")).toBeTruthy();
  });
});
