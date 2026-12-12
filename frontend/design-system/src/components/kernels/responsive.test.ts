import { describe, expect, it } from "vitest";
import {
  BREAKPOINTS,
  BREAKPOINT_MIN_PX,
  breakpointFor,
  containerRule,
  viewportFallbackRule,
} from "./responsive";

describe("breakpointFor", () => {
  it("maps container widths to sm, md, lg at the documented thresholds", () => {
    expect(breakpointFor(0)).toBe("sm");
    expect(breakpointFor(639)).toBe("sm");
    expect(breakpointFor(640)).toBe("md");
    expect(breakpointFor(1023)).toBe("md");
    expect(breakpointFor(1024)).toBe("lg");
    expect(breakpointFor(4000)).toBe("lg");
  });

  it("treats invalid widths as sm rather than throwing", () => {
    expect(breakpointFor(Number.NaN)).toBe("sm");
    expect(breakpointFor(-1)).toBe("sm");
    expect(breakpointFor(Number.POSITIVE_INFINITY)).toBe("sm");
  });
});

describe("breakpoint constants", () => {
  it("lists breakpoints in ascending order with ascending minimums", () => {
    expect(BREAKPOINTS).toEqual(["sm", "md", "lg"]);
    expect(BREAKPOINT_MIN_PX.sm).toBeLessThan(BREAKPOINT_MIN_PX.md);
    expect(BREAKPOINT_MIN_PX.md).toBeLessThan(BREAKPOINT_MIN_PX.lg);
  });
});

describe("containerRule", () => {
  it("returns the body unchanged for sm, which applies everywhere", () => {
    expect(containerRule("card", "sm", "color: red;")).toBe("color: red;");
  });

  it("wraps the body in a named @container rule for md and lg", () => {
    expect(containerRule("card", "md", "display: grid;")).toBe(
      "@container card (min-width: 640px) { display: grid; }",
    );
    expect(containerRule("card", "lg", "gap: 1rem;")).toBe(
      "@container card (min-width: 1024px) { gap: 1rem; }",
    );
  });
});

describe("viewportFallbackRule", () => {
  it("returns the body unchanged for sm and a @media rule for md and lg", () => {
    expect(viewportFallbackRule("sm", "x: 1;")).toBe("x: 1;");
    expect(viewportFallbackRule("md", "x: 1;")).toBe("@media (min-width: 640px) { x: 1; }");
  });
});
