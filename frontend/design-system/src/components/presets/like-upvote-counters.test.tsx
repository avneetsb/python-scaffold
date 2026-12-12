import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LikeUpvoteCounters, toggledCount } from "./like-upvote-counters";

describe("LikeUpvoteCounters (research like-upvote-counters.md)", () => {
  it("liking adds one and unliking removes one, never below zero", () => {
    expect(toggledCount(12, false)).toEqual({ count: 13, liked: true });
    expect(toggledCount(12, true)).toEqual({ count: 11, liked: false });
    expect(toggledCount(0, true)).toEqual({ count: 0, liked: false });
    expect(toggledCount(Number.NaN, false)).toEqual({ count: 1, liked: true });
  });

  it("shows the count in the label and exposes the liked state with aria-pressed", () => {
    render(<LikeUpvoteCounters initialCount={12} initiallyLiked={false} />);
    const button = screen.getByRole("button", { name: "Like (12)" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("toggles the like, updates the count and reports both", () => {
    const onToggle = vi.fn();
    render(<LikeUpvoteCounters initialCount={12} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Like (12)" }));
    expect(onToggle).toHaveBeenLastCalledWith(true, 13);
    const after = screen.getByRole("button", { name: "Like (13)" });
    expect(after.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(after);
    expect(onToggle).toHaveBeenLastCalledWith(false, 12);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<LikeUpvoteCounters />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container like (min-width: 640px)");
    const root = container.querySelector("[data-like-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
