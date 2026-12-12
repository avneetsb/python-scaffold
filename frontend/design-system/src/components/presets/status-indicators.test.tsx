import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusIndicators, statusDescriptor } from "./status-indicators";

describe("StatusIndicators (research status-indicators.md)", () => {
  it("gives each status one label and tone, and falls back to pending for an unknown kind", () => {
    expect(statusDescriptor("failed")).toEqual({ label: "Failed", tone: "danger" });
    expect(statusDescriptor("running")).toEqual({ label: "Running", tone: "info" });
    expect(statusDescriptor("unknown")).toEqual({ label: "Pending", tone: "neutral" });
  });

  it("is a status region whose text carries the label, so colour is not the only signal", () => {
    render(<StatusIndicators status="passed" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Passed");
    expect(status.getAttribute("data-tone")).toBe("success");
  });

  it("is empty with no status: it says so in words rather than guessing", () => {
    render(<StatusIndicators status={null} />);
    expect(screen.getByRole("status").textContent).toContain("No status reported");
  });

  it("hides the decorative dot from assistive technology", () => {
    const { container } = render(<StatusIndicators status="failed" />);
    expect(container.querySelector("[data-dot]")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<StatusIndicators />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container status-indicators (min-width: 640px)");
    const root = container.querySelector("[data-status-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
