import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HorizontalLists } from "./horizontal-lists";

describe("HorizontalLists (research horizontal-lists.md)", () => {
  it("is a labelled row that is a keyboard-focusable scroll region", () => {
    render(<HorizontalLists items={["Inbox", "Sent"]} label="Shortcuts" />);
    const row = screen.getByRole("list", { name: "Shortcuts" });
    expect(row.getAttribute("tabindex")).toBe("0");
    expect(row.style.overflowX).toBe("auto");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("updates its count when the items change", () => {
    const { rerender } = render(<HorizontalLists items={["Inbox"]} label="Shortcuts" />);
    expect(screen.getByRole("list", { name: "Shortcuts" }).getAttribute("data-count")).toBe("1");
    rerender(<HorizontalLists items={["Inbox", "Sent", "Drafts"]} label="Shortcuts" />);
    expect(screen.getByRole("list", { name: "Shortcuts" }).getAttribute("data-count")).toBe("3");
  });

  it("says so when the row is empty and announces loading and errors", () => {
    const { rerender } = render(<HorizontalLists items={[]} emptyText="Nothing pinned" />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByText("Nothing pinned")).toBeTruthy();
    rerender(<HorizontalLists loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading items");
    rerender(<HorizontalLists error="Could not load" />);
    expect(screen.getByRole("alert").textContent).toBe("Could not load");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<HorizontalLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container hlist (min-width: 640px)");
    const root = container.querySelector("[data-hlist-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
