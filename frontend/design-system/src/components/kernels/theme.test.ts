import { describe, expect, it } from "vitest";
import {
  COLOR_BLACK,
  COLOR_BRAND_500,
  COLOR_BRAND_600,
  COLOR_WHITE,
  FIXTURE_BRAND_200,
  FIXTURE_GREY_AA,
  FIXTURE_GREY_BELOW_AA,
} from "../../tokens/colors";
import {
  applyTheme,
  contrastRatio,
  meetsContrast,
  parseHex,
  relativeLuminance,
  resolveTheme,
  systemPrefersDark,
} from "./theme";

describe("resolveTheme", () => {
  it("defaults to light when there is no preference and the OS is light", () => {
    expect(resolveTheme(undefined, false)).toBe("light");
  });

  it("follows the OS preference when the preference is system or unset", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme(undefined, true)).toBe("dark");
  });

  it("an explicit light or dark choice wins over the OS preference", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });
});

describe("applyTheme", () => {
  it("writes data-theme and colour-scheme onto the element", () => {
    const el = document.createElement("div");
    applyTheme(el, "dark");
    expect(el.getAttribute("data-theme")).toBe("dark");
    expect(el.style.colorScheme).toBe("dark");
    applyTheme(el, "light");
    expect(el.getAttribute("data-theme")).toBe("light");
  });
});

describe("systemPrefersDark", () => {
  it("returns false when matchMedia is unavailable", () => {
    expect(systemPrefersDark({} as Window)).toBe(false);
  });

  it("reads the dark media query when matchMedia is available", () => {
    const win = {
      matchMedia: (q: string) => ({ matches: q === "(prefers-color-scheme: dark)" }),
    } as unknown as Window;
    expect(systemPrefersDark(win)).toBe(true);
  });
});

describe("parseHex", () => {
  it("parses six-digit and three-digit hex", () => {
    expect(parseHex(COLOR_BRAND_600)).toEqual([0x4f, 0x46, 0xe5]);
    expect(parseHex(COLOR_WHITE)).toEqual([255, 255, 255]);
  });

  it("rejects anything that is not hex", () => {
    expect(() => parseHex("indigo")).toThrow();
    expect(() => parseHex("#12345")).toThrow();
  });
});

describe("contrast", () => {
  it("black on white is 21:1", () => {
    expect(contrastRatio(COLOR_BLACK, COLOR_WHITE)).toBeCloseTo(21, 5);
  });

  it("identical colours are 1:1", () => {
    expect(contrastRatio(COLOR_BRAND_600, COLOR_BRAND_600)).toBeCloseTo(1, 5);
  });

  it("relative luminance of white is 1 and black is 0", () => {
    expect(relativeLuminance(COLOR_WHITE)).toBeCloseTo(1, 5);
    expect(relativeLuminance(COLOR_BLACK)).toBeCloseTo(0, 5);
  });

  it("applies the WCAG thresholds for text and non-text", () => {
    expect(meetsContrast(COLOR_BLACK, COLOR_WHITE, "text")).toBe(true);
    // The canonical mid-grey on white is a 4.54:1 text pass; the grey one step darker fails below 4.5:1.
    expect(meetsContrast(FIXTURE_GREY_AA, COLOR_WHITE, "text")).toBe(true);
    expect(meetsContrast(FIXTURE_GREY_BELOW_AA, COLOR_WHITE, "text")).toBe(false);
    expect(meetsContrast(FIXTURE_BRAND_200, COLOR_WHITE, "non-text")).toBe(false);
    expect(meetsContrast(COLOR_BRAND_500, COLOR_WHITE, "non-text")).toBe(true);
  });
});
