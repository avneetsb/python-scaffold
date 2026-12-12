import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ResizablePanels, clampSize } from "./resizable-panels";

describe("ResizablePanels (research resizable-panels.md)", () => {
  it("keeps a size between its minimum and maximum; a non-finite size is the minimum", () => {
    expect(clampSize(100, 150, 600)).toBe(150);
    expect(clampSize(900, 150, 600)).toBe(600);
    expect(clampSize(Number.NaN, 150, 600)).toBe(150);
  });

  it("widens in fixed steps and reports each size", () => {
    const onResize = vi.fn();
    render(
      <ResizablePanels initial={120} min={120} max={480} onResize={onResize} label="Sidebar" />,
    );
    expect(screen.getByRole("group", { name: "Sidebar" }).getAttribute("data-size")).toBe("120");
    fireEvent.click(screen.getByRole("button", { name: "Wider" }));
    expect(onResize).toHaveBeenLastCalledWith(170);
    expect(screen.getByText("Width 170 px")).toBeTruthy();
  });

  it("disables the step that would pass a limit", () => {
    render(<ResizablePanels initial={120} min={120} max={480} />);
    expect((screen.getByRole("button", { name: "Narrower" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByRole("button", { name: "Wider" }) as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it("disables both steps when disabled", () => {
    render(<ResizablePanels disabled />);
    expect((screen.getByRole("button", { name: "Narrower" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByRole("button", { name: "Wider" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ResizablePanels />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container resizable (min-width: 640px)");
    const root = container.querySelector("[data-resize-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
