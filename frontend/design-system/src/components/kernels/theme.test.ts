import { describe, expect, it } from "vitest";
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
    expect(parseHex("#4f46e5")).toEqual([0x4f, 0x46, 0xe5]);
    expect(parseHex("#fff")).toEqual([255, 255, 255]);
  });

  it("rejects anything that is not hex", () => {
    expect(() => parseHex("indigo")).toThrow();
    expect(() => parseHex("#12345")).toThrow();
  });
});

describe("contrast", () => {
  it("black on white is 21:1", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("identical colours are 1:1", () => {
    expect(contrastRatio("#4f46e5", "#4f46e5")).toBeCloseTo(1, 5);
  });

  it("relative luminance of white is 1 and black is 0", () => {
    expect(relativeLuminance("#ffffff")).toBeCloseTo(1, 5);
    expect(relativeLuminance("#000000")).toBeCloseTo(0, 5);
  });

  it("applies the WCAG thresholds for text and non-text", () => {
    expect(meetsContrast("#000000", "#ffffff", "text")).toBe(true);
    // #767676 on white is the canonical 4.54:1 text pass; #777777 fails below 4.5:1.
    expect(meetsContrast("#767676", "#ffffff", "text")).toBe(true);
    expect(meetsContrast("#777777", "#ffffff", "text")).toBe(false);
    expect(meetsContrast("#c7d2fe", "#ffffff", "non-text")).toBe(false);
    expect(meetsContrast("#6366f1", "#ffffff", "non-text")).toBe(true);
  });
});
