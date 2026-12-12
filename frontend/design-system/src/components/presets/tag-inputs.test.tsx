import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TagInputs, addTag } from "./tag-inputs";

describe("TagInputs (research tag-inputs.md)", () => {
  it("adds a new trimmed tag and ignores empty and duplicate entries", () => {
    expect(addTag([], "  alpha ", 3)).toEqual(["alpha"]);
    expect(addTag(["alpha"], "alpha", 3)).toEqual(["alpha"]);
    expect(addTag(["alpha"], "   ", 3)).toEqual(["alpha"]);
  });

  it("caps the number of tags at the limit", () => {
    expect(addTag(["a", "b"], "c", 2)).toEqual(["a", "b"]);
  });

  it("adds a tag on Enter, reports it, and announces when the limit is reached", () => {
    const onChange = vi.fn();
    render(<TagInputs label="Keywords" limit={2} onChange={onChange} />);
    const input = screen.getByLabelText("Keywords input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "alpha" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["alpha"]);
    fireEvent.change(input, { target: { value: "beta" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["alpha", "beta"]);
    expect(screen.getByRole("status").textContent).toContain("Limit of 2 reached.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<TagInputs label="Keywords" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container tag (min-width: 640px)");
    const root = container.querySelector("[data-tag-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
