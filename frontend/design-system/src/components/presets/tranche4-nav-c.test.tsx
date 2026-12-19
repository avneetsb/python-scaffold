import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BackToTopButtons, shouldShowBackToTop } from "./back-to-top-buttons";
import { Carousels } from "./carousels";
import { CollapsibleSections } from "./collapsible-sections";
import { SegmentedControls } from "./segmented-controls";

describe("Carousels", () => {
  it("wraps forward and backward around the slides", () => {
    const onIndexChange = vi.fn();
    render(<Carousels slides={["a", "b", "c"]} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByText("a")).toBeInTheDocument();
  });
});

describe("CollapsibleSections", () => {
  it("expands its content and reports the state", () => {
    const onToggle = vi.fn();
    render(
      <CollapsibleSections title="Details" onToggle={onToggle}>
        Body text
      </CollapsibleSections>,
    );
    expect(screen.queryByText("Body text")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Body text")).toBeInTheDocument();
  });
});

describe("SegmentedControls", () => {
  it("reports the chosen segment", () => {
    const onChange = vi.fn();
    render(<SegmentedControls onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Month" }));
    expect(onChange).toHaveBeenLastCalledWith("month");
  });
});

describe("BackToTopButtons", () => {
  it("shows only past the threshold", () => {
    expect(shouldShowBackToTop(100, 300)).toBe(false);
    expect(shouldShowBackToTop(301, 300)).toBe(true);
    expect(shouldShowBackToTop(Number.NaN, 300)).toBe(false);
  });

  it("is hidden above the threshold and reports a jump when shown", () => {
    const onTop = vi.fn();
    const { rerender } = render(<BackToTopButtons scrollY={10} onTop={onTop} />);
    expect(screen.queryByRole("button", { name: "Back to top" })).toBeNull();
    rerender(<BackToTopButtons scrollY={500} onTop={onTop} />);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(onTop).toHaveBeenCalledTimes(1);
  });
});
