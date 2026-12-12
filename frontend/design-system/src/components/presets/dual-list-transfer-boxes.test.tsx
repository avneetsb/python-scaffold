import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { DualListTransferBoxes, transfer } from "./dual-list-transfer-boxes";

describe("DualListTransferBoxes (research dual-list-transfer-boxes.md)", () => {
  it("moves chosen items in source order and ignores unknown items", () => {
    expect(transfer(["A", "B", "C"], ["X"], ["C", "A", "Z"])).toEqual({
      from: ["B"],
      to: ["X", "A", "C"],
    });
  });

  it("adding an item moves it to Selected and reports the selected list", () => {
    const onChange = vi.fn();
    render(
      <DualListTransferBoxes
        available={["Reports", "Billing"]}
        selected={[]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add Billing" }));
    expect(onChange).toHaveBeenLastCalledWith(["Billing"]);
    const selected = screen.getByRole("list", { name: "Selected" });
    expect(within(selected).getByRole("button", { name: "Remove Billing" })).toBeTruthy();
  });

  it("removing an item moves it back to Available and reports the selected list", () => {
    const onChange = vi.fn();
    render(
      <DualListTransferBoxes
        available={["Reports"]}
        selected={["Dashboard"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove Dashboard" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    const available = screen.getByRole("list", { name: "Available" });
    expect(within(available).getByRole("button", { name: "Add Dashboard" })).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DualListTransferBoxes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container transfer (min-width: 640px)");
    const root = container.querySelector("[data-transfer-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
