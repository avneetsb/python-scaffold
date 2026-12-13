import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ScrollableTabs } from "./scrollable-tabs";

const TABS = Array.from({ length: 12 }, (_, i) => ({ id: `t${i}`, label: `Tab ${i + 1}` }));

describe("ScrollableTabs (research scrollable-tabs.md)", () => {
  it("selects a tab by click and reports it", () => {
    const onChange = vi.fn();
    render(<ScrollableTabs tabs={TABS} onChange={onChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Tab 9" }));
    expect(onChange).toHaveBeenLastCalledWith("t8");
    expect(screen.getByRole("tab", { name: "Tab 9" }).getAttribute("aria-selected")).toBe("true");
  });

  it("moves the selection with the arrow keys and leaves the page scroll keys alone", () => {
    const onChange = vi.fn();
    render(<ScrollableTabs tabs={TABS} defaultValue="t0" onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "Tab 1" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("t1");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Tab 2" }), { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("scrolls the selected tab into view after a change", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<ScrollableTabs tabs={TABS} defaultValue="t5" />);
    expect(scrollIntoView).toHaveBeenCalled();
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole("tab", { name: "Tab 6" }));
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  });

  it("keeps the tab row scrollable below md and wraps it at md", () => {
    const { container } = render(<ScrollableTabs tabs={TABS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("overflow-x: auto");
    expect(style).toContain("@container stabs (min-width: 640px)");
    const root = container.querySelector("[data-scrollable-tabs-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });

  it("says so when there are no sections", () => {
    render(<ScrollableTabs tabs={[]} />);
    expect(screen.getByText("No sections.")).toBeTruthy();
  });
});
