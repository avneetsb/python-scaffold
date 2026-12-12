import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ColorSwatch, contrastStatus } from "./color";

describe("contrastStatus (measured values)", () => {
  it("black on white (21:1) meets AA text", () => {
    expect(contrastStatus("#000000", "#ffffff")).toBe("aa-text");
  });

  it("#767676 on white (4.542:1) meets AA text", () => {
    expect(contrastStatus("#767676", "#ffffff")).toBe("aa-text");
  });

  it("#777777 on white (4.478:1) fails AA text but meets AA large (3:1)", () => {
    expect(contrastStatus("#777777", "#ffffff")).toBe("aa-large");
  });

  it("#c7d2fe on white (1.492:1) fails every level", () => {
    expect(contrastStatus("#c7d2fe", "#ffffff")).toBe("fail");
  });
});

describe("ColorSwatch", () => {
  it("names the colour in an accessible label and shows the hex as text", () => {
    render(<ColorSwatch hex="#6366f1" label="Brand" />);
    expect(screen.getByRole("img", { name: "Brand #6366f1" })).toBeTruthy();
    expect(screen.getByText("#6366f1")).toBeTruthy();
  });
});
