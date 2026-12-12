import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DraggableSortableLists, moveItem } from "./draggable-sortable-lists";

function orderOf(): string[] {
  return screen.getAllByRole("listitem").map((li) => li.querySelector("span")?.textContent ?? "");
}

describe("DraggableSortableLists (research draggable-sortable-lists.md)", () => {
  it("moveItem swaps an item with its neighbour and keeps the ends in place", () => {
    expect(moveItem(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 1, 1)).toEqual(["a", "c", "b"]);
    expect(moveItem(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], 2, 1)).toEqual(["a", "b", "c"]);
  });

  it("reorders when Move up is pressed, reports the new order and announces the position", () => {
    const onChange = vi.fn();
    render(<DraggableSortableLists items={["Alpha", "Beta", "Gamma"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Move Beta up" }));
    expect(orderOf()).toEqual(["Beta", "Alpha", "Gamma"]);
    expect(onChange).toHaveBeenLastCalledWith(["Beta", "Alpha", "Gamma"]);
    expect(document.querySelector("[data-announcement]")?.textContent).toBe(
      "Beta is now at position 1 of 3",
    );
  });

  it("disables Move up on the first item and Move down on the last item", () => {
    render(<DraggableSortableLists items={["Alpha", "Beta"]} />);
    expect(
      (screen.getByRole("button", { name: "Move Alpha up" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (screen.getByRole("button", { name: "Move Beta down" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Move Alpha down" }));
    expect(orderOf()).toEqual(["Beta", "Alpha"]);
    expect(
      (screen.getByRole("button", { name: "Move Alpha down" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("says so when there is nothing to order and announces loading and errors", () => {
    const { rerender } = render(<DraggableSortableLists items={[]} />);
    expect(screen.getByText("Nothing to order")).toBeTruthy();
    rerender(<DraggableSortableLists loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading order");
    rerender(<DraggableSortableLists error="Order unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Order unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DraggableSortableLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container sortable (min-width: 640px)");
    const root = container.querySelector("[data-sortable-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
