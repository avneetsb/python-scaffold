import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { VerticalLists } from "./vertical-lists";

describe("VerticalLists (research vertical-lists.md)", () => {
  it("is a labelled list whose count follows the items", () => {
    const { rerender } = render(<VerticalLists items={["Inbox", "Sent"]} label="Folders" />);
    const list = screen.getByRole("list", { name: "Folders" });
    expect(list.getAttribute("data-count")).toBe("2");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    rerender(<VerticalLists items={["Inbox", "Sent", "Drafts"]} label="Folders" />);
    expect(screen.getByRole("list", { name: "Folders" }).getAttribute("data-count")).toBe("3");
  });

  it("says so when there are no items instead of showing nothing", () => {
    render(<VerticalLists items={[]} emptyText="No folders yet" />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByText("No folders yet")).toBeTruthy();
  });

  it("announces loading and reports an error as an alert", () => {
    const { rerender } = render(<VerticalLists loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading items");
    rerender(<VerticalLists error="Could not load folders" />);
    expect(screen.getByRole("alert").textContent).toBe("Could not load folders");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<VerticalLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container vlist (min-width: 640px)");
    const root = container.querySelector("[data-vlist-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
