import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HorizontalTabs, stepIndex } from "./horizontal-tabs";

const TABS = [
  { id: "one", label: "One" },
  { id: "two", label: "Two" },
  { id: "three", label: "Three" },
];

describe("HorizontalTabs (research horizontal-tabs.md)", () => {
  it("steps and wraps at both ends", () => {
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
    expect(stepIndex(0, 1, 0)).toBe(0);
  });

  it("moves the selection with the arrow keys, wraps, and moves focus with it", () => {
    const onChange = vi.fn();
    render(<HorizontalTabs tabs={TABS} onChange={onChange} />);
    const one = screen.getByRole("tab", { name: "One" });
    one.focus();
    fireEvent.keyDown(one, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("three");
    expect(document.activeElement?.textContent).toBe("Three");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Three" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("one");
  });

  it("jumps to the first and last tab with Home and End", () => {
    const onChange = vi.fn();
    render(<HorizontalTabs tabs={TABS} defaultValue="two" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "Two" }), { key: "End" });
    expect(onChange).toHaveBeenLastCalledWith("three");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Three" }), { key: "Home" });
    expect(onChange).toHaveBeenLastCalledWith("one");
  });

  it("shows the panel for the selected tab and changes it on click", () => {
    render(
      <HorizontalTabs
        tabs={TABS}
        panels={{ one: "First panel", two: "Second panel" }}
        defaultValue="one"
      />,
    );
    expect(screen.getByRole("tabpanel").textContent).toBe("First panel");
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(screen.getByRole("tabpanel").textContent).toBe("Second panel");
  });

  it("keeps one tab in the tab order", () => {
    render(<HorizontalTabs tabs={TABS} defaultValue="two" />);
    expect(screen.getByRole("tab", { name: "Two" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("tab", { name: "One" }).getAttribute("tabindex")).toBe("-1");
  });

  it("disables every tab when disabled", () => {
    render(<HorizontalTabs tabs={TABS} disabled />);
    for (const tab of screen.getAllByRole("tab")) {
      expect((tab as HTMLButtonElement).disabled).toBe(true);
    }
  });

  it("says so when there are no sections, and announces loading and errors", () => {
    const { rerender } = render(<HorizontalTabs tabs={[]} />);
    expect(screen.getByText("No sections.")).toBeTruthy();
    expect(screen.queryByRole("tablist")).toBeNull();
    rerender(<HorizontalTabs tabs={TABS} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading sections…");
    rerender(<HorizontalTabs tabs={TABS} error="Sections unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Sections unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<HorizontalTabs tabs={TABS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container htabs (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-htabs-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
