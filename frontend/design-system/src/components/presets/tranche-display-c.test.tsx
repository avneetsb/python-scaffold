import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BentoGrids, tileSpan } from "./bento-grids";
import { Cards } from "./cards";
import { Dividers } from "./dividers";
import { Watermarks, watermarkOpacity } from "./watermarks";

describe("tileSpan", () => {
  it("keeps a tile span within the grid", () => {
    expect(tileSpan(9, 3)).toBe(3);
    expect(tileSpan(0, 3)).toBe(1);
    expect(tileSpan(Number.NaN, 3)).toBe(1);
  });
});

describe("BentoGrids", () => {
  it("bounds each tile's span to the grid width", () => {
    const { container } = render(<BentoGrids columns={3} />);
    const spans = Array.from(container.querySelectorAll("[data-span]")).map((el) =>
      el.getAttribute("data-span"),
    );
    expect(spans).toEqual(["2", "1", "3"]);
  });
});

describe("watermarkOpacity", () => {
  it("keeps opacity between 0.05 and 0.5", () => {
    expect(watermarkOpacity(0)).toBe(0.05);
    expect(watermarkOpacity(0.9)).toBe(0.5);
    expect(watermarkOpacity(Number.NaN)).toBe(0.1);
  });
});

describe("Watermarks", () => {
  it("is hidden from assistive technology and states its bounded opacity", () => {
    const { container } = render(<Watermarks text="DRAFT" opacity={0.9} />);
    const el = container.querySelector("[data-opacity]");
    expect(el?.getAttribute("aria-hidden")).toBe("true");
    expect(el?.getAttribute("data-opacity")).toBe("0.5");
  });
});

describe("Dividers", () => {
  it("is a plain rule without a label and a labelled separator with one", () => {
    const { container, rerender } = render(<Dividers />);
    expect(container.querySelector("hr")).not.toBeNull();
    rerender(<Dividers label="Earlier" />);
    expect(screen.getByRole("separator", { name: "Earlier" })).toBeInTheDocument();
  });
});

describe("Cards", () => {
  it("shows its footer only when one is given", () => {
    const { container, rerender } = render(<Cards title="Plan" />);
    expect(container.querySelector("footer")).toBeNull();
    rerender(<Cards title="Plan" footer={<button type="button">Open</button>} />);
    expect(screen.getByRole("button", { name: "Open" })).toBeInTheDocument();
  });
});
