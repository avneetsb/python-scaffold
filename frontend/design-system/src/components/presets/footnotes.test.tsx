import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footnotes, footnoteNumbers } from "./footnotes";

describe("Footnotes (research footnotes.md)", () => {
  it("is a labelled list of notes, each with a link back to its reference", () => {
    render(<Footnotes notes={[{ id: "n1", text: "Source: annual report" }]} label="Notes" />);
    expect(screen.getByRole("region", { name: "Notes" })).toBeTruthy();
    expect(screen.getByRole("list")).toBeTruthy();
    expect(screen.getByText("Source: annual report")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back" }).getAttribute("href")).toBe("#ref-n1");
  });

  it("numbers notes by first reference and keeps repeats stable", () => {
    const n = footnoteNumbers(["b", "a", "b", "c"]);
    expect([...n.entries()]).toEqual([
      ["b", 1],
      ["a", 2],
      ["c", 3],
    ]);
  });

  it("states that there are no notes when the list is empty", () => {
    render(<Footnotes notes={[]} />);
    expect(screen.getByText("No notes.")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Footnotes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container footnotes (min-width: 640px)");
    const root = container.querySelector("[data-footnotes-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
