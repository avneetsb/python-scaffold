import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Sidebars } from "./sidebars";
import { SkipToContentLinks } from "./skip-to-content-links";
import { StepperWizards, clampStep } from "./stepper-wizards";
import { TableOfContents } from "./table-of-contents";
import { VerticalTabs } from "./vertical-tabs";

describe("StepperWizards", () => {
  it("clamps the step to the flow", () => {
    expect(clampStep(-1, 3)).toBe(0);
    expect(clampStep(7, 3)).toBe(2);
  });

  it("moves between steps and disables the ends", () => {
    const onStepChange = vi.fn();
    render(<StepperWizards steps={["A", "B"]} onStepChange={onStepChange} />);
    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onStepChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});

describe("Sidebars", () => {
  it("collapses and expands, reporting the state", () => {
    const onToggle = vi.fn();
    render(<Sidebars onToggle={onToggle} />);
    expect(screen.getByText("Projects")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Collapse" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.queryByText("Projects")).toBeNull();
  });
});

describe("TableOfContents", () => {
  it("marks the active section and indents by level", () => {
    render(<TableOfContents activeId="setup" />);
    expect(screen.getByRole("link", { name: "Setup" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(screen.getByRole("link", { name: "Setup" }).parentElement?.style.paddingLeft).toBe(
      "12px",
    );
  });
});

describe("VerticalTabs", () => {
  it("moves the selection with the up and down arrows, wrapping", () => {
    const onChange = vi.fn();
    render(<VerticalTabs onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "Profile" }), { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("security");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Security" }), { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith("profile");
  });
});

describe("SkipToContentLinks", () => {
  it("links to the main content target", () => {
    render(<SkipToContentLinks />);
    expect(screen.getByRole("link", { name: "Skip to main content" }).getAttribute("href")).toBe(
      "#main-content",
    );
  });
});
