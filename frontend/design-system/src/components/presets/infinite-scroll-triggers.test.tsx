import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { InfiniteScrollTriggers, shouldLoadMore } from "./infinite-scroll-triggers";

describe("InfiniteScrollTriggers (research infinite-scroll-triggers.md)", () => {
  it("asks for the next page only within the threshold of the end", () => {
    expect(shouldLoadMore(0, 100, 500, 100, true)).toBe(false);
    expect(shouldLoadMore(0, 400, 500, 100, true)).toBe(true);
    expect(shouldLoadMore(450, 400, 500, 100, true)).toBe(true);
    expect(shouldLoadMore(450, 400, 500, 100, false)).toBe(false);
    expect(shouldLoadMore(Number.NaN, 400, 500, 100, true)).toBe(false);
  });

  it("requests a page once from an effect when the reader nears the end", () => {
    const onLoad = vi.fn();
    render(<InfiniteScrollTriggers scrollTop={450} viewport={400} total={500} onLoad={onLoad} />);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it("does not request a page while far from the end, while loading, or after an error", () => {
    const onLoad = vi.fn();
    const { rerender } = render(
      <InfiniteScrollTriggers scrollTop={0} viewport={100} total={500} onLoad={onLoad} />,
    );
    expect(onLoad).not.toHaveBeenCalled();
    rerender(
      <InfiniteScrollTriggers scrollTop={450} viewport={400} total={500} loading onLoad={onLoad} />,
    );
    rerender(
      <InfiniteScrollTriggers
        scrollTop={450}
        viewport={400}
        total={500}
        error="Could not load"
        onLoad={onLoad}
      />,
    );
    expect(onLoad).not.toHaveBeenCalled();
  });

  it("announces loading, the end of the list, an empty list and errors", () => {
    const { rerender } = render(<InfiniteScrollTriggers scrollTop={0} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading more…");
    rerender(<InfiniteScrollTriggers hasMore={false} total={20} />);
    expect(screen.getByRole("status").textContent).toBe("End of list.");
    rerender(<InfiniteScrollTriggers hasMore={false} total={0} />);
    expect(screen.getByRole("status").textContent).toBe("Nothing to show yet.");
    rerender(<InfiniteScrollTriggers error="Could not load more" />);
    expect(screen.getByRole("alert").textContent).toBe("Could not load more");
  });

  it("adapts to its container: the md rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<InfiniteScrollTriggers />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container infinitescroll (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-infinite-scroll-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
