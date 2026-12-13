import { fireEvent, render, screen } from "@testing-library/react";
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

  it("names the rows as one group after the surface title", () => {
    render(<ControlGroups title="Settings" />);
    expect(screen.getByRole("group", { name: "Settings" })).toContainElement(
      screen.getByRole("switch"),
    );
  });

  it("toggles the switch's aria-checked state when activated", () => {
    render(<ControlGroups />);
    const toggle = screen.getByRole("switch");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ControlGroups />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container control-groups (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-cg-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("control-groups");
  });
});
