import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CascadingDropdowns, childOptions } from "./cascading-dropdowns";

const tree = { Europe: ["Berlin", "Paris"], Asia: ["Tokyo"] };

describe("CascadingDropdowns (research cascading-dropdowns.md)", () => {
  it("offers no children for an unknown or empty parent, and the parent's children otherwise", () => {
    expect(childOptions(tree, "")).toEqual([]);
    expect(childOptions(tree, "Africa")).toEqual([]);
    expect(childOptions(tree, "Europe")).toEqual(["Berlin", "Paris"]);
  });

  it("keeps the city disabled until a region is chosen", () => {
    render(<CascadingDropdowns tree={tree} />);
    expect((screen.getByLabelText("City") as HTMLSelectElement).disabled).toBe(true);
    fireEvent.change(screen.getByLabelText("Region"), { target: { value: "Europe" } });
    expect((screen.getByLabelText("City") as HTMLSelectElement).disabled).toBe(false);
  });

  it("changing the region clears the city and reports the new region with no city", () => {
    const onChange = vi.fn();
    render(<CascadingDropdowns tree={tree} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Region"), { target: { value: "Europe" } });
    fireEvent.change(screen.getByLabelText("City"), { target: { value: "Paris" } });
    expect(onChange).toHaveBeenLastCalledWith("Europe", "Paris");
    fireEvent.change(screen.getByLabelText("Region"), { target: { value: "Asia" } });
    expect(onChange).toHaveBeenLastCalledWith("Asia", null);
    expect((screen.getByLabelText("City") as HTMLSelectElement).value).toBe("");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CascadingDropdowns tree={tree} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container cascade (min-width: 640px)");
    const root = container.querySelector("[data-cascade-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
