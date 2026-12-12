import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { ReconciliationSplitViews, reconCounts } from "./reconciliation-split-views";

describe("ReconciliationSplitViews (research reconciliation-split-views.md)", () => {
  it("counts matched and unmatched rows and drops none", () => {
    expect(
      reconCounts([
        { id: "t1", matched: true },
        { id: "t2", matched: false },
        { id: "t3", matched: true },
      ]),
    ).toEqual({ matched: 2, unmatched: 1 });
  });

  it("names the two sides and lists each item on its own side", () => {
    render(<ReconciliationSplitViews label="Reconciliation" />);
    const matched = screen.getByRole("region", { name: "Matched" });
    const unmatched = screen.getByRole("region", { name: "Unmatched" });
    expect(within(matched).getByText("2 matched")).toBeInTheDocument();
    expect(
      within(matched)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["t1", "t3"]);
    expect(within(unmatched).getByText("1 unmatched")).toBeInTheDocument();
    expect(
      within(unmatched)
        .getAllByRole("listitem")
        .map((li) => li.textContent),
    ).toEqual(["t2"]);
    expect(screen.getByRole("group", { name: "Reconciliation" })).toBeTruthy();
  });

  it("says so when there is nothing to reconcile and announces loading and errors", () => {
    const { rerender } = render(<ReconciliationSplitViews rows={[]} />);
    expect(screen.getByText("Nothing to reconcile.")).toBeTruthy();
    rerender(<ReconciliationSplitViews loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading reconciliation…");
    rerender(<ReconciliationSplitViews error="Items unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Items unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ReconciliationSplitViews />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container recon (min-width: 640px)");
    const root = container.querySelector("[data-reconciliation-split-views-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
