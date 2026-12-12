import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MaintenanceBanners, isInMaintenanceWindow } from "./maintenance-banners";

describe("MaintenanceBanners (research maintenance-banners.md)", () => {
  it("is active from start up to but not including end", () => {
    expect(isInMaintenanceWindow(100, 100, 200)).toBe(true);
    expect(isInMaintenanceWindow(199, 100, 200)).toBe(true);
    expect(isInMaintenanceWindow(200, 100, 200)).toBe(false);
    expect(isInMaintenanceWindow(50, 100, 200)).toBe(false);
  });

  it("is an alert that states the maintenance inside the window", () => {
    render(<MaintenanceBanners now={150} start={100} end={200} />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("maintenance");
    expect(alert.getAttribute("data-window-end")).toBe("200");
  });

  it("shows nothing outside the announced window", () => {
    const { container, rerender } = render(<MaintenanceBanners now={50} start={100} end={200} />);
    expect(container.firstChild).toBeNull();
    rerender(<MaintenanceBanners now={200} start={100} end={200} />);
    expect(container.firstChild).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<MaintenanceBanners now={150} start={100} end={200} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container maintenance (min-width: 640px)");
    const root = container.querySelector("[data-maintenance-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
