import { useState } from "react";
import { TIMEFRAME_MS, type Timeframe } from "../../finance/bars";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "chart-toolbar";
const CONTAINER_CSS = [
  "[data-chart-toolbar-root] [role='group'] { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); margin-block-end: var(--ds-space-2); }",
  "[data-chart-toolbar-root] button { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-3); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font: inherit; font-variant-numeric: tabular-nums; }",
  "[data-chart-toolbar-root] button[aria-pressed='true'] { border-color: var(--ds-color-brand-600); background: var(--ds-color-brand-50); font-weight: var(--ds-weight-semibold); }",
  "[data-chart-toolbar-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-chart-toolbar-root] [role='group'] { gap: var(--ds-space-3); }",
  ),
].join("\n");

/** Chart types the toolbar offers; the chart draws the one that is selected. */
const CHART_TYPES = ["candlestick", "ohlc", "line"] as const;
export type ChartType = (typeof CHART_TYPES)[number];

const CHART_TYPE_LABEL: Readonly<Record<ChartType, string>> = {
  candlestick: "Candlestick",
  ohlc: "OHLC bars",
  line: "Line",
};

/** Every standard timeframe, in the order of finance/bars. */
const ALL_TIMEFRAMES = Object.keys(TIMEFRAME_MS) as Timeframe[];

export interface ChartToolbarProps {
  timeframes?: readonly Timeframe[];
  chartTypes?: readonly ChartType[];
  /** Timeframe selected when the toolbar first renders. */
  defaultTimeframe?: Timeframe;
  /** Chart type selected when the toolbar first renders. */
  defaultChartType?: ChartType;
  onTimeframeChange?: (timeframe: Timeframe) => void;
  onChartTypeChange?: (chartType: ChartType) => void;
  label?: string;
}

/**
 * ChartToolbar: a timeframe group and a chart-type group, each a row of toggle buttons. The pressed button carries
 * aria-pressed, so the selection is announced by name, not by color alone. Every button is at least 44 by 44 pixels
 * and works with the keyboard. The toolbar only selects; it does not re-aggregate bars (finance/bars does that).
 */
export function ChartToolbar({
  timeframes = ALL_TIMEFRAMES,
  chartTypes = CHART_TYPES,
  defaultTimeframe = "1m",
  defaultChartType = "candlestick",
  onTimeframeChange,
  onChartTypeChange,
  label = "Chart toolbar",
}: ChartToolbarProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe);
  const [chartType, setChartType] = useState<ChartType>(defaultChartType);
  return (
    <div
      data-chart-toolbar-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="chart-toolbar" label={label} aria-label={label}>
        <div role="group" aria-label="Timeframe">
          {timeframes.map((tf) => (
            <button
              key={tf}
              type="button"
              aria-pressed={tf === timeframe}
              onClick={() => {
                setTimeframe(tf);
                onTimeframeChange?.(tf);
              }}
            >
              {tf}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Chart type">
          {chartTypes.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={type === chartType}
              onClick={() => {
                setChartType(type);
                onChartTypeChange?.(type);
              }}
            >
              {CHART_TYPE_LABEL[type]}
            </button>
          ))}
        </div>
      </DsSurface>
    </div>
  );
}
