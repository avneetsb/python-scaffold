import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RatingStars } from "./rating-stars";

describe("RatingStars (research rating-stars.md)", () => {
  it("is a labelled radiogroup with one radio per star, each named by its value", () => {
    render(<RatingStars label="Rating" max={5} />);
    expect(screen.getByRole("radiogroup", { name: "Rating" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("radio", { name: "3 of 5" })).toBeTruthy();
  });

  it("marks the chosen star and reports the new value when a star is picked", () => {
    const onChange = vi.fn();
    render(<RatingStars label="Rating" defaultValue={2} onChange={onChange} />);
    expect(screen.getByRole("radio", { name: "2 of 5" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    expect(onChange).toHaveBeenLastCalledWith(4);
    expect(screen.getByRole("radio", { name: "4 of 5" }).getAttribute("aria-checked")).toBe("true");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RatingStars label="Rating" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container rating (min-width: 640px)");
    const root = container.querySelector("[data-rating-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
