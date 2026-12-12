import { describe, expect, it } from "vitest";
import { computePlacement, fits, supportsAnchorPositioning, type Rect } from "./placement";

const viewport = { width: 800, height: 600 };
const anchor: Rect = { left: 100, top: 100, width: 80, height: 32 };

describe("computePlacement", () => {
  it("places below the anchor when there is room", () => {
    const p = computePlacement(anchor, { width: 200, height: 120 }, viewport, "bottom", 8);
    expect(p.side).toBe("bottom");
    expect(p.top).toBe(100 + 32 + 8);
    expect(p.left).toBe(100);
  });

  it("flips above the anchor when the preferred bottom side does not fit", () => {
    const low: Rect = { left: 100, top: 520, width: 80, height: 32 };
    const p = computePlacement(low, { width: 200, height: 120 }, viewport, "bottom", 8);
    expect(p.side).toBe("top");
    expect(p.top).toBe(520 - 120 - 8);
  });

  it("clamps left so the floating box stays inside the viewport", () => {
    const right: Rect = { left: 760, top: 100, width: 40, height: 32 };
    const p = computePlacement(right, { width: 200, height: 120 }, viewport, "bottom", 8);
    expect(p.left).toBe(800 - 200);
  });

  it("never returns a negative left", () => {
    const off: Rect = { left: -50, top: 100, width: 40, height: 32 };
    const p = computePlacement(off, { width: 200, height: 120 }, viewport);
    expect(p.left).toBe(0);
  });
});

describe("fits", () => {
  it("checks space on the requested side including the gap", () => {
    expect(fits(anchor, 120, 600, "bottom", 8)).toBe(true);
    expect(fits(anchor, 600, 600, "bottom", 8)).toBe(false);
    expect(fits(anchor, 90, 600, "top", 8)).toBe(true);
    expect(fits(anchor, 95, 600, "top", 8)).toBe(false);
  });
});

describe("supportsAnchorPositioning", () => {
  it("is false when CSS.supports is absent", () => {
    expect(supportsAnchorPositioning(undefined)).toBe(false);
    expect(supportsAnchorPositioning({})).toBe(false);
  });

  it("reports the engine answer for anchor-name when CSS.supports exists", () => {
    expect(supportsAnchorPositioning({ supports: () => true })).toBe(true);
    expect(supportsAnchorPositioning({ supports: () => false })).toBe(false);
  });
});
