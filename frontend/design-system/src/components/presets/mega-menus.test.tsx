import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MegaMenus } from "./mega-menus";

describe("MegaMenus (research mega-menus.md)", () => {
  it("is a labelled navigation whose group buttons expose their state with aria-expanded", () => {
    render(<MegaMenus label="Browse" />);
    expect(screen.getByRole("navigation", { name: "Browse" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Products" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("opens one group's panel at a time and a second press on the same group closes it", () => {
    render(<MegaMenus label="Browse" />);
    const products = screen.getByRole("button", { name: "Products" });
    fireEvent.click(products);
    expect(products.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("region", { name: "Products" })).toBeTruthy();
    fireEvent.click(products);
    expect(screen.queryByRole("region", { name: "Products" })).toBeNull();
  });

  it("Escape closes the open group and returns focus to its button", () => {
    render(<MegaMenus label="Browse" />);
    const resources = screen.getByRole("button", { name: "Resources" });
    fireEvent.click(resources);
    fireEvent.keyDown(screen.getByRole("navigation", { name: "Browse" }), { key: "Escape" });
    expect(screen.queryByRole("region", { name: "Resources" })).toBeNull();
    expect(document.activeElement).toBe(resources);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MegaMenus label="Browse" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container mega (min-width: 640px)");
    const root = container.querySelector("[data-mega-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
