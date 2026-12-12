import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FloatingToolbars } from "./floating-toolbars";

function stopOf(name: string): string | null {
  return screen.getByRole("button", { name }).getAttribute("tabindex");
}

describe("FloatingToolbars (research floating-toolbars.md)", () => {
  it("is one tab stop: the first tool is in the tab order and the rest are not", () => {
    render(<FloatingToolbars />);
    expect(screen.getByRole("toolbar", { name: "Selection tools" })).toBeTruthy();
    expect(stopOf("Comment")).toBe("0");
    expect(stopOf("Highlight")).toBe("-1");
    expect(stopOf("Share")).toBe("-1");
  });

  it("moves focus with Left and Right, wrapping at both ends, and Home and End jump to the ends", () => {
    render(<FloatingToolbars />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Comment" }), { key: "ArrowRight" });
    expect(stopOf("Highlight")).toBe("0");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Highlight" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Highlight" }), { key: "ArrowLeft" });
    fireEvent.keyDown(screen.getByRole("button", { name: "Comment" }), { key: "ArrowLeft" });
    expect(stopOf("Share")).toBe("0");
    fireEvent.keyDown(screen.getByRole("button", { name: "Share" }), { key: "Home" });
    expect(stopOf("Comment")).toBe("0");
    fireEvent.keyDown(screen.getByRole("button", { name: "Comment" }), { key: "End" });
    expect(stopOf("Share")).toBe("0");
  });

  it("reports the tool activated", () => {
    const onActivate = vi.fn();
    render(<FloatingToolbars onActivate={onActivate} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(onActivate).toHaveBeenCalledWith("Share");
  });

  it("disables every tool and marks the toolbar disabled", () => {
    render(<FloatingToolbars disabled />);
    expect((screen.getByRole("button", { name: "Comment" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(
      screen.getByRole("toolbar", { name: "Selection tools" }).getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it("says so when there are no tools", () => {
    render(<FloatingToolbars tools={[]} />);
    expect(screen.getByText("No tools available.")).toBeTruthy();
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<FloatingToolbars />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container floating (min-width: 640px)");
    const root = container.querySelector("[data-float-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
