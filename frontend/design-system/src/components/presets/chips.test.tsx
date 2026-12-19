import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Chips } from "./chips";

describe("Chips (research chips.md)", () => {
  it("removes a filter and reports the item and the filters that remain", () => {
    const onRemove = vi.fn();
    render(<Chips items={["Open", "Closed", "Urgent"]} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter Closed" }));
    expect(onRemove).toHaveBeenLastCalledWith("Closed", ["Open", "Urgent"]);
    expect(screen.queryByText("Closed")).toBeNull();
  });

  it("names the list of active filters and each remove control", () => {
    render(<Chips items={["Open"]} />);
    expect(screen.getByRole("list", { name: "Active filters" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove filter Open" })).toBeTruthy();
  });

  it("is empty once every filter is removed, and says so in words", () => {
    render(<Chips items={["Open"]} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter Open" }));
    expect(screen.getByText("No filters applied.")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("disables every remove control when disabled", () => {
    const onRemove = vi.fn();
    render(<Chips items={["Open", "Urgent"]} disabled onRemove={onRemove} />);
    const remove = screen.getByRole("button", { name: "Remove filter Open" }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    fireEvent.click(remove);
    expect(onRemove).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Chips items={["Open"]} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container chips (min-width: 640px)");
    const root = container.querySelector("[data-chips-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
