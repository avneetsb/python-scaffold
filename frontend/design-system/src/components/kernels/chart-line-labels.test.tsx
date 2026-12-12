import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Chart } from "./charts";

/** Direct point labels: each point of a single-series line shows its value. */
describe("Line direct value labels", () => {
  it("labels every point with its value", () => {
    render(<Chart type="line" data={[3, 8, 5]} />);
    expect(screen.getAllByText("8").length).toBeGreaterThan(0);
    expect(screen.getAllByText("5").length).toBeGreaterThan(0);
  });

  it("changes the labels when the data changes", () => {
    const first = render(<Chart type="line" data={[1, 2]} />).container.textContent;
    const second = render(<Chart type="line" data={[7, 9]} />).container.textContent;
    expect(second).not.toBe(first);
  });
});
