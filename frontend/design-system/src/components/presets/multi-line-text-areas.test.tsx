import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MultiLineTextAreas, textBudget } from "./multi-line-text-areas";

describe("MultiLineTextAreas (research multi-line-text-areas.md)", () => {
  it("counts characters left against the limit", () => {
    expect(textBudget("abc", 10)).toEqual({ remaining: 7, over: false });
    expect(textBudget("abcdef", 4)).toEqual({ remaining: -2, over: true });
  });

  it("names the field by its visible label and links the counter with aria-describedby", () => {
    render(<MultiLineTextAreas label="Notes" limit={20} />);
    const field = screen.getByLabelText("Notes") as HTMLTextAreaElement;
    expect(field.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.getElementById(field.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "20 characters left",
    );
  });

  it("reports going over the limit as an alert and marks the field invalid", () => {
    render(<MultiLineTextAreas label="Notes" limit={3} />);
    const field = screen.getByLabelText("Notes") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: "abcde" } });
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("2 over the limit");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MultiLineTextAreas label="Notes" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container multi-line (min-width: 640px)");
    const root = container.querySelector("[data-multi-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
