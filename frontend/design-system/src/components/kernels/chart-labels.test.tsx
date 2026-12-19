import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Chart } from "./charts";

/** Direct value labels: each bar shows its own figure, so the reading does not depend on a legend. */
describe("Chart direct value labels", () => {
  it("labels each bar with its value", () => {
    render(<Chart type="bar" data={[4, 9, 2]} />);
    expect(screen.getAllByText("4").length).toBeGreaterThan(0);
    expect(screen.getAllByText("9").length).toBeGreaterThan(0);
    expect(screen.getAllByText("2").length).toBeGreaterThan(0);
  });

  it("labels change when the data changes", () => {
    const { container, unmount } = render(<Chart type="bar" data={[5, 6]} />);
    const before = container.textContent;
    unmount();
    const after = render(<Chart type="bar" data={[7, 8]} />).container.textContent;
    expect(after).not.toBe(before);
  });
});
