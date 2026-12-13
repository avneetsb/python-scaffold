import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Carousels } from "./carousels";

describe("Carousels (research carousels.md)", () => {
  it("shows the next and previous slide and wraps at both ends", () => {
    const onIndexChange = vi.fn();
    render(<Carousels slides={["a", "b", "c"]} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByText("c")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByText("a")).toBeTruthy();
  });

  it("is a named carousel whose slides are groups labelled by position", () => {
    render(<Carousels slides={["a", "b", "c"]} label="Highlights" defaultIndex={1} />);
    const carousel = screen.getByRole("region", { name: "Highlights" });
    expect(carousel.getAttribute("aria-roledescription")).toBe("carousel");
    const slide = screen.getByRole("group", { name: "2 of 3" });
    expect(slide.getAttribute("aria-roledescription")).toBe("slide");
    expect(slide.textContent).toBe("b");
  });

  it("says so when there are no slides and hides the controls", () => {
    render(<Carousels slides={[]} />);
    expect(screen.getByText("No slides to show.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("announces loading and reports an error as an alert", () => {
    const { rerender } = render(<Carousels loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading slides");
    rerender(<Carousels error="Slides unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Slides unavailable");
  });

  it("does not change slide when disabled", () => {
    const onIndexChange = vi.fn();
    render(<Carousels slides={["a", "b"]} disabled onIndexChange={onIndexChange} />);
    const next = screen.getByRole("button", { name: "Next slide" }) as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    fireEvent.click(next);
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Carousels />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container carousel (min-width: 640px)");
    const root = container.querySelector("[data-carousel-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
