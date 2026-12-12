import { scale, type LinearScale } from "./chart-geometry";
import { niceTicks } from "./chart-axis";

/**
 * SVG axes for the chart engine: a horizontal and a vertical axis with round
 * tick values from `niceTicks`, placed with the same linear scales as the series.
 * Labels are real SVG text, so they are readable by assistive technology and
 * selectable. No runtime dependency.
 */

export interface ChartAxesProps {
  xScale: LinearScale;
  yScale: LinearScale;
  xCount?: number;
  yCount?: number;
  label: string;
}

export function ChartAxes({ xScale, yScale, xCount = 5, yCount = 5, label }: ChartAxesProps) {
  const xTicks = niceTicks(xScale.domainMin, xScale.domainMax, xCount);
  const yTicks = niceTicks(yScale.domainMin, yScale.domainMax, yCount);
  return (
    <svg role="img" aria-label={label}>
      {xTicks.map((v) => (
        <text key={`x${v}`} x={scale(xScale, v)} y={0} data-axis="x" data-value={v}>
          {v}
        </text>
      ))}
      {yTicks.map((v) => (
        <text key={`y${v}`} x={0} y={scale(yScale, v)} data-axis="y" data-value={v}>
          {v}
        </text>
      ))}
    </svg>
  );
}
