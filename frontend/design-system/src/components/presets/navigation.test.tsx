import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Accordions } from "./accordions";
import { Breadcrumbs } from "./breadcrumbs";
import { HorizontalTabs, stepIndex } from "./horizontal-tabs";
import { Pagination, clampPage } from "./pagination";
import { Pills } from "./pills";

// Tranche 4 navigation components (ADR-0014): state and input behaviour, not only rendering.

describe("clampPage and Pagination", () => {
  it("clamps to 1..pageCount and rounds fractions", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(2.6, 5)).toBe(3);
  });

  it("moves forward and back and disables the ends", () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });
});

describe("Breadcrumbs", () => {
  it("marks the last item as the current page and reports earlier selections by index", () => {
    const onSelect = vi.fn();
    render(<Breadcrumbs items={["Home", "Catalog", "Charts"]} onSelect={onSelect} />);
    expect(screen.getByText("Charts").getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: "Catalog" }));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});

describe("HorizontalTabs", () => {
  it("steps and wraps with stepIndex", () => {
    expect(stepIndex(2, 1, 3)).toBe(0);
    expect(stepIndex(0, -1, 3)).toBe(2);
  });

  it("selects on click and moves with the arrow keys", () => {
    const onChange = vi.fn();
    const { container } = render(<HorizontalTabs onChange={onChange} />);
    fireEvent.click(screen.getByRole("tab", { name: "Activity" }));
    expect(onChange).toHaveBeenLastCalledWith("activity");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Activity" }), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("settings");
    expect(container.querySelector("[data-active-tab]")?.getAttribute("data-active-tab")).toBe(
      "settings",
    );
  });
});

describe("Accordions", () => {
  it("toggles one section and closes the others when multiple is off", () => {
    render(<Accordions />);
    const shipping = screen.getByRole("button", { name: "Shipping" });
    fireEvent.click(shipping);
    expect(shipping.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(shipping.getAttribute("aria-expanded")).toBe("false");
  });

  it("keeps several sections open when multiple is on", () => {
    render(<Accordions allowMultiple />);
    fireEvent.click(screen.getByRole("button", { name: "Shipping" }));
    fireEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getByRole("button", { name: "Shipping" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Returns" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });
});

describe("Pills", () => {
  it("reports the full selected set after each toggle", () => {
    const onChange = vi.fn();
    render(<Pills onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Design" }));
    fireEvent.click(screen.getByRole("button", { name: "Code" }));
    expect(onChange).toHaveBeenLastCalledWith(["Design", "Code"]);
    fireEvent.click(screen.getByRole("button", { name: "Design" }));
    expect(onChange).toHaveBeenLastCalledWith(["Code"]);
  });
});
