import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Chart } from "./charts";

/** Direct slice labels: a large slice names its category and value without a legend. */
describe("Pie direct labels", () => {
  it("labels a wide slice with its name and value", () => {
    render(
      <Chart
        type="pie"
        data={[
          { label: "Cash", value: 70 },
          { label: "Card", value: 30 },
        ]}
      />,
    );
    expect(screen.getByText("Cash 70")).toBeTruthy();
  });

  it("omits the label on a narrow slice", () => {
    const { container } = render(
      <Chart
        type="pie"
        data={[
          { label: "Big", value: 99 },
          { label: "Tiny", value: 1 },
        ]}
      />,
    );
    expect(container.textContent).not.toContain("Tiny 1");
  });
});
