import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Tags, normaliseTag } from "./tags";

describe("Tags (research tags.md)", () => {
  it("normalises a candidate: trimmed, lower-cased, rejected when empty or already present", () => {
    expect(normaliseTag("  Urgent ", ["design"])).toBe("urgent");
    expect(normaliseTag("   ", [])).toBeNull();
    expect(normaliseTag("Design", ["design"])).toBeNull();
  });

  it("adds a normalised tag on Enter and reports the full set", () => {
    const onChange = vi.fn();
    render(<Tags initial={["design"]} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Add tag"), { target: { value: "  Review " } });
    fireEvent.keyDown(screen.getByLabelText("Add tag"), { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["design", "review"]);
    expect(screen.getByRole("group", { name: "Tags" }).textContent).toContain("review");
  });

  it("removes one tag and reports the rest", () => {
    const onChange = vi.fn();
    render(<Tags initial={["a", "b"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Remove a" }));
    expect(onChange).toHaveBeenLastCalledWith(["b"]);
  });

  it("explains a rejected duplicate in visible text and marks the input invalid", () => {
    const onChange = vi.fn();
    render(<Tags initial={["design"]} onChange={onChange} />);
    const input = screen.getByLabelText("Add tag");
    fireEvent.change(input, { target: { value: "Design" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe('"Design" is already a tag.');
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByRole("status").id);
  });

  it("is empty with no tags: the empty message is shown and no tag is listed", () => {
    render(<Tags initial={[]} />);
    expect(screen.getByText("No tags yet.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
  });

  it("does not change tags when disabled", () => {
    const onChange = vi.fn();
    render(<Tags initial={["a"]} disabled onChange={onChange} />);
    const remove = screen.getByRole("button", { name: "Remove a" }) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    expect((screen.getByLabelText("Add tag") as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(remove);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Tags />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container tags (min-width: 640px)");
    const root = container.querySelector("[data-tags-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
