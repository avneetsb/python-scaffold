import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Checkbox, Rating, Slider, Switch, ToggleButton } from "./controls";

/**
 * Render + interaction tests for the control kernels. Each control carries
 * genuine behaviour and ARIA semantics, so tests assert the accessible role
 * and the state change a user action produces.
 */
describe("control kernels", () => {
  it("ToggleButton reflects aria-pressed and toggles on click", () => {
    render(<ToggleButton>Go</ToggleButton>);
    const btn = screen.getByRole("button", { name: "Go" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });

  it("Switch renders a switch role", () => {
    render(<Switch label="Notify" />);
    expect(screen.getByRole("switch")).toBeInTheDocument();
  });

  it("Checkbox is associated with its label", () => {
    render(<Checkbox label="Accept" />);
    expect(screen.getByLabelText("Accept")).toBeInTheDocument();
  });

  it("Slider renders a range input", () => {
    render(<Slider label="Volume" defaultValue={10} />);
    expect(screen.getByRole("slider")).toBeInTheDocument();
  });

  it("Rating renders one radio per star", () => {
    render(<Rating defaultValue={2} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
  });
});
