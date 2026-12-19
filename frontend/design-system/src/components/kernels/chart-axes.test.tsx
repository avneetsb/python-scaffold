import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChartAxes } from "./chart-axes";

const xs = { domainMin: 0, domainMax: 10, rangeMin: 0, rangeMax: 100 };
const ys = { domainMin: 0, domainMax: 10, rangeMin: 100, rangeMax: 0 };

describe("ChartAxes", () => {
  it("labels the axes with nice round tick values", () => {
    const { container } = render(
      <ChartAxes xScale={xs} yScale={ys} xCount={5} yCount={5} label="Sales" />,
    );
    const xLabels = Array.from(container.querySelectorAll("text[data-axis='x']")).map(
      (t) => t.textContent,
    );
    expect(xLabels).toEqual(["0", "2", "4", "6", "8", "10"]);
    expect(screen.getByRole("img", { name: "Sales" })).toBeTruthy();
  });

  it("places a tick with the same scale as the series", () => {
    const { container } = render(<ChartAxes xScale={xs} yScale={ys} label="Sales" />);
    const tenth = container.querySelector("text[data-axis='x'][data-value='10']");
    expect(tenth?.getAttribute("x")).toBe("100");
  });
});
