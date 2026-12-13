import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RiskExposureGauge, exposureReading } from "./risk-exposure-gauge";

// RiskExposureGauge (research fin-analytics, fin-live): utilization is exact in basis points; the status is written in
// words; a breach states its excess in currency. Fixture: a $1,000.00 limit (100000 minor units).

describe("exposureReading (exact classification)", () => {
  it("62000 against 100000 is 6200 basis points and within limit", () => {
    expect(exposureReading(62000, 100000)).toEqual({
      status: "ok",
      utilizationBps: 6200n,
      excessMinor: 0n,
    });
  });

  it("80% or more is near the limit (8000 basis points is the threshold)", () => {
    expect(exposureReading(80000, 100000).status).toBe("warning");
    expect(exposureReading(79990, 100000).status).toBe("ok");
  });

  it("over 100% is a breach, and the excess is exact", () => {
    expect(exposureReading(105000, 100000)).toEqual({
      status: "breach",
      utilizationBps: 10500n,
      excessMinor: 5000n,
    });
  });

  it("exactly at the limit is not a breach", () => {
    expect(exposureReading(100000, 100000).status).toBe("warning");
    expect(exposureReading(100000, 100000).excessMinor).toBe(0n);
  });

  it("a zero limit means no limit, with no share", () => {
    expect(exposureReading(5000, 0)).toEqual({
      status: "no-limit",
      utilizationBps: null,
      excessMinor: 0n,
    });
  });

  it("utilization rounds half away from zero: 1 of 3 is 3333 basis points", () => {
    expect(exposureReading(1, 3).utilizationBps).toBe(3333n);
  });
});

describe("RiskExposureGauge input dependence", () => {
  it("reads the share and the status in words", () => {
    render(<RiskExposureGauge exposureMinor={62000} limitMinor={100000} />);
    expect(screen.getByText("62% of the $1,000.00 limit: within limit")).toBeTruthy();
  });

  it("names a near-limit reading in words, not only by color", () => {
    render(<RiskExposureGauge exposureMinor={85000} limitMinor={100000} />);
    expect(screen.getByText("85% of the $1,000.00 limit: near limit")).toBeTruthy();
  });

  it("states the excess when the limit is breached and caps the meter at 100", () => {
    render(<RiskExposureGauge exposureMinor={105000} limitMinor={100000} />);
    expect(screen.getByText("105% of the $1,000.00 limit: limit breached by $50.00")).toBeTruthy();
    const meter = screen.getByRole("meter");
    expect(meter.getAttribute("aria-valuenow")).toBe("100");
    expect(meter.getAttribute("data-status")).toBe("breach");
  });

  it("exposes the meter's value and text to assistive technology", () => {
    render(<RiskExposureGauge exposureMinor={62000} limitMinor={100000} />);
    const meter = screen.getByRole("meter", { name: "Risk exposure" });
    expect(meter.getAttribute("aria-valuemax")).toBe("100");
    expect(meter.getAttribute("aria-valuenow")).toBe("62");
    expect(meter.getAttribute("aria-valuetext")).toBe("62% of the $1,000.00 limit: within limit");
  });

  it("says there is no limit instead of showing a share", () => {
    render(<RiskExposureGauge exposureMinor={5000} limitMinor={0} />);
    expect(screen.getByText("No limit set")).toBeTruthy();
  });
});

describe("RiskExposureGauge frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<RiskExposureGauge />);
    const root = container.querySelector("[data-risk-exposure-gauge-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("risk-exposure-gauge");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container risk-exposure-gauge (min-width: 640px)",
    );
  });
});
