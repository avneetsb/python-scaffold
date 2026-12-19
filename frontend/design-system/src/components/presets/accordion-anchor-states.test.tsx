import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AnchorLinks } from "./anchor-links";
import { Accordions } from "./accordions";

/** State matrix: empty containers say so; a single-open accordion closes the other section; the current section is marked. */
describe("accordion and anchor link states", () => {
  it("says so when an accordion has no sections", () => {
    render(<Accordions items={[]} />);
    expect(screen.getByText("No sections to show.")).toBeTruthy();
  });

  it("closes the other section when one opens unless multiple is allowed", () => {
    render(
      <Accordions
        items={[
          { id: "a", title: "Alpha", content: "first" },
          { id: "b", title: "Beta", content: "second" },
        ]}
        defaultOpen={["a"]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Beta" }));
    expect(screen.queryByText("first")).toBeNull();
    expect(screen.getByText("second")).toBeTruthy();
  });

  it("says so when there are no page sections", () => {
    render(<AnchorLinks links={[]} label="Page sections" />);
    expect(screen.getByText("No sections on this page.")).toBeTruthy();
  });

  it("marks only the active section as the current location", () => {
    const { container } = render(<AnchorLinks activeId="details" />);
    const current = container.querySelectorAll('[aria-current="location"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toBe("Details");
  });
});
