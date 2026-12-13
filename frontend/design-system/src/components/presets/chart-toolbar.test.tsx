import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChartToolbar } from "./chart-toolbar";

// Research chart-toolbar.md: the timeframes are the finance/bars standard set; the pressed toggle carries aria-pressed;
// each button is 44 by 44 pixels at least; the selection callbacks receive the exact timeframe and chart type.

describe("ChartToolbar (research chart-toolbar.md)", () => {
  it("offers the five standard timeframes, with the default one pressed", () => {
    render(<ChartToolbar />);
    const group = screen.getByRole("group", { name: "Timeframe" });
    const labels = Array.from(group.querySelectorAll("button")).map((b) => b.textContent);
    expect(labels).toEqual(["1m", "5m", "15m", "1h", "1d"]);
    expect(screen.getByRole("button", { name: "1m" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "1h" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("moves the pressed state and reports the exact timeframe on click", () => {
    const onTimeframeChange = vi.fn();
    render(<ChartToolbar onTimeframeChange={onTimeframeChange} />);
    fireEvent.click(screen.getByRole("button", { name: "1h" }));
    expect(onTimeframeChange).toHaveBeenCalledWith("1h");
    expect(screen.getByRole("button", { name: "1h" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "1m" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("offers candlestick, OHLC bars and line, and reports the chosen chart type", () => {
    const onChartTypeChange = vi.fn();
    render(<ChartToolbar onChartTypeChange={onChartTypeChange} />);
    expect(screen.getByRole("button", { name: "Candlestick" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "OHLC bars" }));
    expect(onChartTypeChange).toHaveBeenCalledWith("ohlc");
    expect(screen.getByRole("button", { name: "OHLC bars" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("uses the requested default selection and a named region", () => {
    render(<ChartToolbar defaultTimeframe="1d" defaultChartType="line" />);
    expect(screen.getByRole("button", { name: "1d" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Line" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("region", { name: "Chart toolbar" })).toBeTruthy();
  });

  it("sets a 44 pixel minimum target and an inline-size container named chart-toolbar", () => {
    const { container } = render(<ChartToolbar />);
    expect(container.querySelector("style")?.textContent).toContain("min-height: 44px");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container chart-toolbar (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-toolbar-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("chart-toolbar");
  });
});
