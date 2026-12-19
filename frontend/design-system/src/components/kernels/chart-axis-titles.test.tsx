import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Chart, defaultAxisTitles, measureCaption } from "./charts";

/** Every chart states what it measures: cartesian charts title both axes, the rest show a measure caption. */
describe("chart axis titles and captions", () => {
  it("titles both axes of a bar chart with its defaults", () => {
    render(<Chart type="bar" data={[1, 2]} />);
    expect(screen.getByText("Category")).toBeTruthy();
    expect(screen.getByText("Value")).toBeTruthy();
  });

  it("uses the axis titles it is given", () => {
    render(<Chart type="line" data={[1, 2]} xAxisTitle="Month" yAxisTitle="Revenue (k)" />);
    expect(screen.getByText("Month")).toBeTruthy();
    expect(screen.getByText("Revenue (k)")).toBeTruthy();
  });

  it("gives a histogram bin and count titles", () => {
    expect(defaultAxisTitles("histogram")).toEqual({ x: "Bin", y: "Count" });
  });

  it("captions a pie with the measure it shows instead of axes", () => {
    render(<Chart type="pie" data={[3, 1]} />);
    expect(screen.getByText("Share of total")).toBeTruthy();
    expect(screen.queryByText("Category")).toBeNull();
  });

  it("gives every non-cartesian type a caption", () => {
    expect(measureCaption("gauge")).toBe("Percent of range");
    expect(measureCaption("radar")).toBe("Value by dimension");
    expect(measureCaption("network")).toBe("Connections");
  });
});
