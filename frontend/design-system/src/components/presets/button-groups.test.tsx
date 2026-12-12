import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ButtonGroups } from "./button-groups";

describe("ButtonGroups (research button-groups.md)", () => {
  it("renders the default three actions inside one labelled group", () => {
    render(<ButtonGroups />);
    expect(screen.getByRole("group", { name: "Alignment" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Left" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Right" })).toBeTruthy();
  });

  it("reports the index of the pressed button", () => {
    const onSelect = vi.fn();
    render(<ButtonGroups onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Middle" }));
    expect(onSelect).toHaveBeenLastCalledWith(1);
  });

  it("calls the item's own handler before reporting the index", () => {
    const calls: string[] = [];
    render(
      <ButtonGroups
        items={[{ label: "Save", onClick: () => calls.push("item") }]}
        onSelect={(i) => calls.push(`select:${i}`)}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(calls).toEqual(["item", "select:0"]);
  });

  it("suggests chips when there are more than five actions", () => {
    const six = ["a", "b", "c", "d", "e", "f"].map((label) => ({ label }));
    render(<ButtonGroups items={six} />);
    expect(screen.getByRole("note").textContent).toContain("consider chips");
  });

  it("says so when there are no actions", () => {
    render(<ButtonGroups items={[]} label="Empty" />);
    expect(screen.getByText("No actions available.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ButtonGroups />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container button-group (min-width: 640px)");
    const root = container.querySelector("[data-group-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
