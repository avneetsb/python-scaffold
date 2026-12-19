import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { InlineAlertBanners, severityRole } from "./inline-alert-banners";
import { NotificationDots, dotLabel } from "./notification-dots";
import { Popovers } from "./popovers";
import { Snackbars } from "./snackbars";
import { StatusIndicators, statusDescriptor } from "./status-indicators";

describe("Popovers", () => {
  it("toggles from the trigger and closes on Escape", () => {
    const onOpenChange = vi.fn();
    render(<Popovers onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("InlineAlertBanners", () => {
  it("assigns assertive or polite roles by severity", () => {
    expect(severityRole("danger")).toBe("alert");
    expect(severityRole("warning")).toBe("alert");
    expect(severityRole("info")).toBe("status");
  });

  it("dismisses when asked and reports it", () => {
    const onDismiss = vi.fn();
    render(<InlineAlertBanners severity="warning" dismissible onDismiss={onDismiss} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("StatusIndicators", () => {
  it("gives each status one label and tone, and falls back to pending", () => {
    expect(statusDescriptor("failed")).toEqual({ label: "Failed", tone: "danger" });
    expect(statusDescriptor("unknown")).toEqual({ label: "Pending", tone: "neutral" });
  });

  it("shows the label, so colour is not the only signal", () => {
    render(<StatusIndicators status="passed" />);
    expect(screen.getByRole("status").textContent).toContain("Passed");
  });
});

describe("NotificationDots", () => {
  it("caps the count at 99+ and hides zero", () => {
    expect(dotLabel(7)).toBe("7");
    expect(dotLabel(120)).toBe("99+");
    expect(dotLabel(0)).toBeNull();
  });

  it("renders nothing for zero", () => {
    const { container } = render(<NotificationDots count={0} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("Snackbars", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("dismisses itself after its timeout and reports it", () => {
    const onDismiss = vi.fn();
    render(<Snackbars message="Saved" timeoutMs={1000} onDismiss={onDismiss} />);
    expect(screen.getByRole("status").textContent).toBe("Saved");
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(screen.queryByRole("status")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
