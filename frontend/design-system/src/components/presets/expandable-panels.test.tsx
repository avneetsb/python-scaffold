import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { ExpandablePanels } from "./expandable-panels";

describe("ExpandablePanels (research expandable-panels.md)", () => {
  it("opens the body when the title is pressed and reports each toggle", () => {
    const onToggle = vi.fn();
    render(
      <ExpandablePanels title="More" onToggle={onToggle}>
        Hidden text
      </ExpandablePanels>,
    );
    expect(screen.queryByText("Hidden text")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Hidden text")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(onToggle).toHaveBeenLastCalledWith(false);
    expect(screen.queryByText("Hidden text")).toBeNull();
  });

  it("opens by default when asked and labels the body region with its title", () => {
    render(
      <ExpandablePanels title="Options" defaultOpen>
        Choices
      </ExpandablePanels>,
    );
    expect(screen.getByRole("button", { name: "Options" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByRole("region", { name: "Options" }).textContent).toBe("Choices");
  });

  it("says so when there is no body content", () => {
    render(<ExpandablePanels defaultOpen>{null}</ExpandablePanels>);
    expect(screen.getByText("No content to show.")).toBeTruthy();
  });

  it("announces loading and shows an error in place of the body when open", () => {
    const { rerender } = render(<ExpandablePanels defaultOpen loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading content");
    rerender(<ExpandablePanels defaultOpen error="Options unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Options unavailable");
  });

  it("does not open when disabled", () => {
    render(
      <ExpandablePanels title="Locked" disabled>
        Hidden
      </ExpandablePanels>,
    );
    const button = screen.getByRole("button", { name: "Locked" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(screen.queryByText("Hidden")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ExpandablePanels />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container expandable (min-width: 640px)");
    const root = container.querySelector("[data-expandable-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
