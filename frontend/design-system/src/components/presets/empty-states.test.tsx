import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EmptyStates } from "./empty-states";

describe("EmptyStates (research empty-states.md)", () => {
  it("is a region named by its heading and says why the list is empty", () => {
    render(<EmptyStates title="No invoices" description="Invoices you send appear here." />);
    expect(screen.getByRole("region", { name: "No invoices" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "No invoices" })).toBeTruthy();
    expect(screen.getByText("Invoices you send appear here.")).toBeTruthy();
  });

  it("reports when its action is chosen", () => {
    const onAction = vi.fn();
    render(<EmptyStates title="No invoices" actionLabel="Add invoice" onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Add invoice" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("offers no button when there is no next step", () => {
    render(<EmptyStates actionLabel="" />);
    expect(screen.getByRole("heading", { name: "No projects yet" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<EmptyStates />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container empty (min-width: 640px)");
    const root = container.querySelector("[data-empty-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
