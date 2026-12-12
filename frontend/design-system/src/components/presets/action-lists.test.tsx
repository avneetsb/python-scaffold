import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ActionLists } from "./action-lists";

describe("ActionLists (research action-lists.md)", () => {
  it("runs the chosen action with its id and leaves disabled actions inert", () => {
    const onRun = vi.fn();
    render(<ActionLists onRun={onRun} />);
    fireEvent.click(screen.getByRole("button", { name: "Rename" }));
    expect(onRun).toHaveBeenLastCalledWith("rename");
    const move = screen.getByRole("button", { name: "Move" }) as HTMLButtonElement;
    expect(move.disabled).toBe(true);
    fireEvent.click(move);
    expect(onRun).toHaveBeenCalledTimes(1);
  });

  it("is a named list with one button per action", () => {
    render(<ActionLists label="Document actions" />);
    expect(screen.getByRole("list", { name: "Document actions" })).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("says so when there are no actions", () => {
    render(<ActionLists actions={[]} />);
    expect(screen.getByText("No actions available.")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("announces loading and reports an error as an alert", () => {
    const { rerender } = render(<ActionLists loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading actions");
    rerender(<ActionLists error="Actions unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Actions unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ActionLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container alist (min-width: 640px)");
    const root = container.querySelector("[data-alist-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
