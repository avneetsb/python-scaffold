import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Breadcrumbs } from "./breadcrumbs";

/** State matrix: an empty trail says so instead of rendering an empty landmark; the last item is the current page. */
describe("Breadcrumbs states", () => {
  it("says so when there is no trail", () => {
    render(<Breadcrumbs items={[]} />);
    expect(screen.getByText("No location set.")).toBeTruthy();
  });

  it("marks only the last item as the current page", () => {
    render(<Breadcrumbs items={["Home", "Charts"]} />);
    expect(screen.getByText("Charts").getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Home" })).toBeTruthy();
  });
});
