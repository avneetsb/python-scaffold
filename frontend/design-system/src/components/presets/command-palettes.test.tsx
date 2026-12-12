import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CommandPalettes, filterCommands } from "./command-palettes";

const commands = [
  { id: "new", label: "New document" },
  { id: "export", label: "Export as PDF" },
  { id: "share", label: "Share link" },
];

describe("CommandPalettes (research command-palettes.md)", () => {
  it("keeps commands whose label contains every query word, in order", () => {
    expect(filterCommands(commands, "")).toHaveLength(3);
    expect(filterCommands(commands, "export pdf").map((c) => c.id)).toEqual(["export"]);
    expect(filterCommands(commands, "document share")).toEqual([]);
  });

  it("is a labelled dialog with a search box for the commands", () => {
    render(<CommandPalettes commands={commands} />);
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeTruthy();
    expect(screen.getByRole("combobox")).toBeTruthy();
  });

  it("running a command reports its id and clears the search", () => {
    const onRun = vi.fn();
    render(<CommandPalettes commands={commands} onRun={onRun} />);
    const box = screen.getByRole("combobox") as HTMLInputElement;
    fireEvent.change(box, { target: { value: "share" } });
    fireEvent.keyDown(box, { key: "ArrowDown" });
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onRun).toHaveBeenLastCalledWith("share");
    expect(box.value).toBe("");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CommandPalettes commands={commands} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container palette (min-width: 640px)");
    const root = container.querySelector("[data-palette-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
