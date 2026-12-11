import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ControlGroups } from "./control-groups";

/**
 * Composition proof: ControlGroups must render the control kernels' real
 * widgets (ARIA switch and slider roles, labelled checkbox input) — not the
 * placeholder body the uniform surface wrappers fall back to.
 */
describe("ControlGroups", () => {
  it("composes the control kernels with their ARIA semantics", () => {
    render(<ControlGroups title="Settings" />);
    expect(screen.getByRole("switch")).toBeInTheDocument();
    expect(screen.getByLabelText("Accept terms")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });

  it("honours custom row labels", () => {
    render(
      <ControlGroups switchLabel="Email alerts" checkboxLabel="Digest" sliderLabel="Frequency" />,
    );
    expect(screen.getByText("Email alerts")).toBeInTheDocument();
    expect(screen.getByLabelText("Digest")).toBeInTheDocument();
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });
});
