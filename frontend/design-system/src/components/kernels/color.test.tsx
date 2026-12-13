import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ColorSwatch, contrastStatus } from "./color";
import {
  COLOR_BLACK,
  COLOR_BRAND_500,
  COLOR_WHITE,
  FIXTURE_BRAND_200,
  FIXTURE_GREY_AA,
  FIXTURE_GREY_BELOW_AA,
} from "../../tokens/colors";

describe("contrastStatus (measured values)", () => {
  it("black on white (21:1) meets AA text", () => {
    expect(contrastStatus(COLOR_BLACK, COLOR_WHITE)).toBe("aa-text");
  });

  it("mid grey on white (4.542:1) meets AA text", () => {
    expect(contrastStatus(FIXTURE_GREY_AA, COLOR_WHITE)).toBe("aa-text");
  });

  it("just-below-AA grey on white (4.478:1) fails AA text but meets AA large (3:1)", () => {
    expect(contrastStatus(FIXTURE_GREY_BELOW_AA, COLOR_WHITE)).toBe("aa-large");
  });

  it("pale brand tint on white (1.492:1) fails every level", () => {
    expect(contrastStatus(FIXTURE_BRAND_200, COLOR_WHITE)).toBe("fail");
  });
});

describe("ColorSwatch", () => {
  it("names the colour in an accessible label and shows the hex as text", () => {
    render(<ColorSwatch hex={COLOR_BRAND_500} label="Brand" />);
    expect(screen.getByRole("img", { name: `Brand ${COLOR_BRAND_500}` })).toBeTruthy();
    expect(screen.getByText(COLOR_BRAND_500)).toBeTruthy();
  });
});
