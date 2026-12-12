import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InlineAlertBanners, severityLabel, severityRole } from "./inline-alert-banners";

describe("InlineAlertBanners (research inline-alert-banners.md)", () => {
  it("is an assertive alert for a warning and a polite status for information", () => {
    const { rerender } = render(
      <InlineAlertBanners severity="warning" message="Quota near limit" />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Quota near limit");
    rerender(<InlineAlertBanners severity="info" message="Trial ends soon" />);
    expect(screen.getByRole("status").textContent).toContain("Trial ends soon");
  });

  it("shows the severity in words, so colour is not the only cue", () => {
    render(<InlineAlertBanners severity="danger" message="Payment failed" />);
    expect(screen.getByText("Error:")).toBeTruthy();
    expect(severityLabel("success")).toBe("Success");
  });

  it("dismisses when asked and reports it", () => {
    const onDismiss = vi.fn();
    render(<InlineAlertBanners severity="warning" dismissible onDismiss={onDismiss} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss message" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("renders nothing for a blank message", () => {
    const { container } = render(<InlineAlertBanners message="  " />);
    expect(container.firstChild).toBeNull();
  });

  it("assigns assertive or polite roles by severity", () => {
    expect(severityRole("danger")).toBe("alert");
    expect(severityRole("warning")).toBe("alert");
    expect(severityRole("info")).toBe("status");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<InlineAlertBanners />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container alert (min-width: 640px)");
    const root = container.querySelector("[data-alert-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
