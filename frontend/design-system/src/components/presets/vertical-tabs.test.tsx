import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { VerticalTabs } from "./vertical-tabs";

const TABS = [
  { id: "profile", label: "Profile" },
  { id: "billing", label: "Billing" },
  { id: "security", label: "Security" },
];

describe("VerticalTabs (research vertical-tabs.md)", () => {
  it("moves the selection with the up and down arrows, wrapping at both ends", () => {
    const onChange = vi.fn();
    render(<VerticalTabs tabs={TABS} onChange={onChange} />);
    const profile = screen.getByRole("tab", { name: "Profile" });
    profile.focus();
    fireEvent.keyDown(profile, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("security");
    expect(document.activeElement?.textContent).toBe("Security");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Security" }), { key: "ArrowDown" });
    expect(onChange).toHaveBeenLastCalledWith("profile");
  });

  it("ignores the left and right arrows so the page keeps horizontal scrolling", () => {
    const onChange = vi.fn();
    render(<VerticalTabs tabs={TABS} onChange={onChange} />);
    fireEvent.keyDown(screen.getByRole("tab", { name: "Profile" }), { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("marks the list as vertical and shows the panel for the selected tab", () => {
    render(<VerticalTabs tabs={TABS} panels={{ billing: "Invoices and plan" }} />);
    expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe("vertical");
    fireEvent.click(screen.getByRole("tab", { name: "Billing" }));
    expect(screen.getByRole("tabpanel").textContent).toBe("Invoices and plan");
    expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe(
      screen.getByRole("tab", { name: "Billing" }).id,
    );
  });

  it("says so when there are no sections, and announces loading and errors", () => {
    const { rerender } = render(<VerticalTabs tabs={[]} />);
    expect(screen.getByText("No sections.")).toBeTruthy();
    rerender(<VerticalTabs tabs={TABS} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading sections…");
    rerender(<VerticalTabs tabs={TABS} error="Sections unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Sections unavailable");
  });

  it("adapts to its container: the md rule places the panel beside the list", () => {
    const { container } = render(<VerticalTabs tabs={TABS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container vtabs (min-width: 640px)");
    expect(style).toContain("flex-direction: row");
    const root = container.querySelector("[data-vtabs-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
