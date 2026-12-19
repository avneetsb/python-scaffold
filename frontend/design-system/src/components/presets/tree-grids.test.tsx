import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { toggleExpanded, TreeGrids, treeMove, visibleTreeItems } from "./tree-grids";

const NODES = [
  { id: "docs", label: "Docs", children: [{ id: "guide", label: "Guide" }] },
  { id: "src", label: "Source" },
];

describe("TreeGrids (research tree-grids.md)", () => {
  it("adds and removes one id", () => {
    expect(toggleExpanded([], "docs")).toEqual(["docs"]);
    expect(toggleExpanded(["docs", "src"], "docs")).toEqual(["src"]);
  });

  it("lists children only under an expanded branch, in reading order", () => {
    expect(visibleTreeItems(NODES, []).map((i) => i.id)).toEqual(["docs", "src"]);
    expect(visibleTreeItems(NODES, ["docs"]).map((i) => [i.id, i.depth])).toEqual([
      ["docs", 0],
      ["guide", 1],
      ["src", 0],
    ]);
  });

  it("moves with the APG treeview keys: Right expands then enters, Left leaves then collapses", () => {
    const items = visibleTreeItems(NODES, ["docs"]);
    expect(treeMove(items, 0, "ArrowRight", [])).toEqual({ index: 0, expanded: ["docs"] });
    expect(treeMove(items, 0, "ArrowRight", ["docs"])).toEqual({ index: 1, expanded: ["docs"] });
    expect(treeMove(items, 1, "ArrowLeft", ["docs"])).toEqual({ index: 0, expanded: ["docs"] });
    expect(treeMove(items, 0, "ArrowLeft", ["docs"])).toEqual({ index: 0, expanded: [] });
    expect(treeMove(items, 2, "Home", [])).toEqual({ index: 0, expanded: [] });
    expect(treeMove(items, 0, "End", [])).toEqual({ index: 2, expanded: [] });
  });

  it("shows children only after the branch is expanded, and marks the branch expanded", () => {
    render(<TreeGrids nodes={NODES} />);
    expect(screen.queryByText("Guide")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Docs" }));
    expect(screen.getByText("Guide")).toBeInTheDocument();
    expect(
      screen
        .getByRole("button", { name: "Docs" })
        .closest('[role="treeitem"]')
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("opens a branch with the keyboard and moves focus into it", () => {
    render(<TreeGrids nodes={NODES} />);
    const tree = screen.getByRole("tree", { name: "Files" });
    const docs = screen.getByRole("button", { name: "Docs" });
    docs.focus();
    fireEvent.keyDown(tree, { key: "ArrowRight" });
    expect(screen.getByText("Guide")).toBeInTheDocument();
    fireEvent.keyDown(tree, { key: "ArrowRight" });
    expect(document.activeElement?.textContent).toBe("Guide");
  });

  it("keeps one item in the tab order", () => {
    render(<TreeGrids nodes={NODES} />);
    expect(screen.getByRole("button", { name: "Docs" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("button", { name: "Source" }).getAttribute("tabindex")).toBe("-1");
  });

  it("says so when there are no nodes and announces loading and errors", () => {
    const { rerender } = render(<TreeGrids nodes={[]} />);
    expect(screen.getByText("No files to show.")).toBeTruthy();
    expect(screen.queryByRole("tree")).toBeNull();
    rerender(<TreeGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading files…");
    rerender(<TreeGrids error="Files unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Files unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<TreeGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container treegrids (min-width: 640px)");
    const root = container.querySelector("[data-tree-grids-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
