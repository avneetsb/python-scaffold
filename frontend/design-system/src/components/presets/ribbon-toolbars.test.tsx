import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RibbonToolbars } from "./ribbon-toolbars";

describe("RibbonToolbars (research ribbon-toolbars.md)", () => {
  it("is one named toolbar whose tools sit in named groups", () => {
    render(<RibbonToolbars />);
    expect(screen.getByRole("toolbar", { name: "Ribbon" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Clipboard" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Insert" })).toBeTruthy();
  });

  it("is one tab stop and moves focus across group boundaries, wrapping at the ends", () => {
    render(<RibbonToolbars />);
    expect(screen.getByRole("button", { name: "Paste" }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByRole("button", { name: "Copy" }).getAttribute("tabindex")).toBe("-1");
    fireEvent.focus(screen.getByRole("button", { name: "Copy" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Copy" }), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Table" }).getAttribute("tabindex")).toBe("0");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Table" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Paste" }), { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: "Image" }).getAttribute("tabindex")).toBe("0");
  });

  it("reports the tool activated", () => {
    const onActivate = vi.fn();
    render(<RibbonToolbars onActivate={onActivate} />);
    fireEvent.click(screen.getByRole("button", { name: "Image" }));
    expect(onActivate).toHaveBeenCalledWith("Image");
  });

  it("disables every tool when disabled", () => {
    render(<RibbonToolbars disabled />);
    expect((screen.getByRole("button", { name: "Paste" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("says so when there are no tools", () => {
    render(<RibbonToolbars groups={[]} />);
    expect(screen.getByText("No tools available.")).toBeTruthy();
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RibbonToolbars />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container ribbon (min-width: 640px)");
    const root = container.querySelector("[data-ribbon-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
