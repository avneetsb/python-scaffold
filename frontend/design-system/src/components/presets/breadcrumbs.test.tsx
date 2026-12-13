import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Breadcrumbs } from "./breadcrumbs";

describe("Breadcrumbs (research breadcrumbs.md)", () => {
  it("reports the index of an earlier item when it is chosen", () => {
    const onSelect = vi.fn();
    render(<Breadcrumbs items={["Home", "Catalog", "Charts"]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Catalog" }));
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("marks only the last item as the current page and does not make it a control", () => {
    render(<Breadcrumbs items={["Home", "Charts"]} />);
    const current = screen.getByText("Charts");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.tagName).toBe("SPAN");
    expect(screen.queryByRole("button", { name: "Charts" })).toBeNull();
  });

  it("is a labelled navigation landmark that holds the trail", () => {
    render(<Breadcrumbs items={["Home", "Charts"]} label="Trail" />);
    const nav = screen.getByRole("navigation", { name: "Trail" });
    expect(nav.querySelectorAll("li")).toHaveLength(2);
  });

  it("says so when there is no trail, and announces loading and errors", () => {
    const { rerender } = render(<Breadcrumbs items={[]} />);
    expect(screen.getByText("No location set.")).toBeTruthy();
    rerender(<Breadcrumbs loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading location…");
    rerender(<Breadcrumbs error="Location unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Location unavailable");
  });

  it("disables the earlier items when disabled", () => {
    render(<Breadcrumbs items={["Home", "Charts"]} disabled />);
    expect((screen.getByRole("button", { name: "Home" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Breadcrumbs />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container breadcrumbs (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-breadcrumbs-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
