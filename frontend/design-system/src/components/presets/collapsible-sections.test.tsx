import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { CollapsibleSections } from "./collapsible-sections";

describe("CollapsibleSections (research collapsible-sections.md)", () => {
  it("shows the content when the title is pressed and reports the new state", () => {
    const onToggle = vi.fn();
    render(
      <CollapsibleSections title="Details" onToggle={onToggle}>
        Body text
      </CollapsibleSections>,
    );
    expect(screen.queryByText("Body text")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Body text")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Details" }));
    expect(onToggle).toHaveBeenLastCalledWith(false);
    expect(screen.queryByText("Body text")).toBeNull();
  });

  it("labels the region with its title and links the button to it", () => {
    render(
      <CollapsibleSections title="Billing" defaultOpen>
        Invoices
      </CollapsibleSections>,
    );
    const button = screen.getByRole("button", { name: "Billing" });
    expect(button.getAttribute("aria-expanded")).toBe("true");
    const region = screen.getByRole("region", { name: "Billing" });
    expect(region.id).toBe(button.getAttribute("aria-controls"));
  });

  it("says so when there is no content", () => {
    render(
      <CollapsibleSections title="Notes" defaultOpen>
        {null}
      </CollapsibleSections>,
    );
    expect(screen.getByText("No content to show.")).toBeTruthy();
  });

  it("announces loading and shows an error in place of the content when open", () => {
    const { rerender } = render(<CollapsibleSections title="Notes" defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading content");
    rerender(<CollapsibleSections title="Notes" defaultOpen error="Notes unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Notes unavailable");
  });

  it("does not open when disabled", () => {
    render(
      <CollapsibleSections title="Locked" disabled>
        Hidden
      </CollapsibleSections>,
    );
    const button = screen.getByRole("button", { name: "Locked" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(screen.queryByText("Hidden")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CollapsibleSections />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container collapsible (min-width: 640px)");
    const root = container.querySelector("[data-collapsible-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
