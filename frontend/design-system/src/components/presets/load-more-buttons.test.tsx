import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LoadMoreButtons } from "./load-more-buttons";

describe("LoadMoreButtons (research load-more-buttons.md)", () => {
  it("loads the next page on press and shows that it is busy", async () => {
    let finish: () => void = () => {};
    const loadPage = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<LoadMoreButtons loadPage={loadPage} />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(loadPage).toHaveBeenCalledTimes(1);
    const busy = screen.getByRole("button", { name: "Loading…" }) as HTMLButtonElement;
    expect(busy.disabled).toBe(true);
    expect(busy.getAttribute("aria-busy")).toBe("true");
    finish();
    await waitFor(() => expect(screen.getByRole("button", { name: "Load more" })).toBeTruthy());
  });

  it("shows an alert when the request fails and lets the reader try again", async () => {
    const loadPage = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    render(<LoadMoreButtons loadPage={loadPage} />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Could not load more.");
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(loadPage).toHaveBeenCalledTimes(2);
  });

  it("is removed when nothing is left to load", () => {
    render(<LoadMoreButtons hasMore={false} />);
    expect(screen.queryByRole("button", { name: "Load more" })).toBeNull();
  });

  it("uses the label it is given", () => {
    render(<LoadMoreButtons label="Show older" />);
    expect(screen.getByRole("button", { name: "Show older" })).toBeTruthy();
  });

  it("adapts to its container: the md rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<LoadMoreButtons />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container loadmore (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-load-more-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
