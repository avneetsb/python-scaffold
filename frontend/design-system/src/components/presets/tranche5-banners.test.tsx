import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GlobalAnnouncementBars } from "./global-announcement-bars";
import { MaintenanceBanners, isInMaintenanceWindow } from "./maintenance-banners";
import { ProgressTrackers, currentStepIndex } from "./progress-trackers";
import { RadialProgressRings, ringPercent } from "./radial-progress-rings";

describe("GlobalAnnouncementBars", () => {
  it("hides when dismissed and reports it", () => {
    const onDismiss = vi.fn();
    render(<GlobalAnnouncementBars onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("region", { name: "Announcement" })).toBeNull();
  });
});

describe("isInMaintenanceWindow", () => {
  it("is active from start up to but not including end", () => {
    expect(isInMaintenanceWindow(100, 100, 200)).toBe(true);
    expect(isInMaintenanceWindow(199, 100, 200)).toBe(true);
    expect(isInMaintenanceWindow(200, 100, 200)).toBe(false);
    expect(isInMaintenanceWindow(50, 100, 200)).toBe(false);
  });
});

describe("MaintenanceBanners", () => {
  it("shows only inside the announced window", () => {
    const { container, rerender } = render(<MaintenanceBanners now={50} start={100} end={200} />);
    expect(container.firstChild).toBeNull();
    rerender(<MaintenanceBanners now={150} start={100} end={200} />);
    expect(screen.getByRole("alert").textContent).toContain("maintenance");
  });
});

describe("currentStepIndex", () => {
  it("keeps the index inside the list and returns -1 for no steps", () => {
    expect(currentStepIndex(9, 4)).toBe(3);
    expect(currentStepIndex(-1, 4)).toBe(0);
    expect(currentStepIndex(0, 0)).toBe(-1);
  });
});

describe("ProgressTrackers", () => {
  it("marks earlier stages done and the current one", () => {
    const { container } = render(<ProgressTrackers steps={["A", "B", "C"]} current={1} />);
    expect(container.querySelector('[data-state="done"]')?.textContent).toBe("A");
    expect(container.querySelector('[aria-current="step"]')?.textContent).toBe("B");
    expect(container.querySelector('[data-state="todo"]')?.textContent).toBe("C");
  });
});

describe("RadialProgressRings", () => {
  it("clamps and rounds the percentage", () => {
    expect(ringPercent(150)).toBe(100);
    expect(ringPercent(-4)).toBe(0);
    expect(ringPercent(41.6)).toBe(42);
    expect(ringPercent(Number.NaN)).toBe(0);
  });

  it("announces the clamped value", () => {
    render(<RadialProgressRings value={300} label="Goal" />);
    expect(screen.getByRole("progressbar", { name: "Goal" }).getAttribute("aria-valuenow")).toBe(
      "100",
    );
  });
});
