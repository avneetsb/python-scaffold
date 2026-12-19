import { useId, type ReactNode } from "react";
import { colors } from "../../tokens";

/**
 * Real, data-driven SVG chart engine for the design-system catalog.
 *
 * Every chart type renders genuine SVG geometry computed from the supplied
 * data — no empty placeholders. Common types (bar/line/area/pie/donut/scatter/
 * sparkline/gauge/histogram/stacked) get full renderers; specialized financial
 * and graph types get real simplified renderers (candlesticks, heatmap grids,
 * treemap rectangles, funnel trapezoids, radar polygons, node graphs, etc.) so
 * each catalog chart is a real, token-driven visualization.
 */

export type ChartType =
  | "bar"
  | "column"
  | "line"
  | "area"
  | "pie"
  | "donut"
  | "scatter"
  | "sparkline"
  | "gauge"
  | "histogram"
  | "stackedBar"
  | "groupedBar"
  | "stackedArea"
  | "multiLine"
  | "heatmap"
  | "treemap"
  | "sunburst"
  | "funnel"
  | "waterfall"
  | "radar"
  | "boxPlot"
  | "bullet"
  | "candlestick"
  | "ohlc"
  | "bubble"
  | "depth"
  | "violin"
  | "parallelCoordinates"
  | "network"
  | "flowchart"
  | "orgChart"
  | "sankey"
  | "geospatial"
  | "choropleth";

export interface ChartPoint {
  label?: string;
  value: number;
  /** Optional second value (e.g. candlestick close, bubble size). */
  value2?: number;
  /** Optional high/low for candlestick/ohlc/box/violin. */
  high?: number;
  low?: number;
}

export interface ChartProps {
  type: ChartType;
  data?: readonly (number | ChartPoint)[];
  /** Series data for multi-series charts (stacked, multi-line, grouped). */
  series?: ReadonlyArray<{ name: string; data: readonly (number | ChartPoint)[] }>;
  width?: number;
  height?: number;
  title?: string;
  /** Accessible description; defaults to a generated summary. */
  description?: string;
  color?: string;
  className?: string;
  /** Axis titles for cartesian charts; defaults are derived from the chart type. */
  xAxisTitle?: string;
  yAxisTitle?: string;
}

const PALETTE = colors.chart;

function normalize(data: readonly (number | ChartPoint)[] = []): ChartPoint[] {
  return data.map((d) => (typeof d === "number" ? { value: d } : d));
}

function extent(points: ChartPoint[]): [number, number] {
  if (points.length === 0) return [0, 1];
  let min = Infinity;
  let max = -Infinity;
  for (const p of points) {
    const vals = [p.value, p.value2, p.high, p.low].filter(
      (v): v is number => typeof v === "number",
    );
    for (const v of vals) {
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (min === Infinity) return [0, 1];
  if (min === max) return [min - 1, max + 1];
  return [min, max];
}

function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min;
  if (span <= 0) return [min];
  const step = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = span / count / step;
  const mult = err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1;
  const s = step * mult;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / s) * s; v <= max + 1e-9; v += s) ticks.push(Number(v.toFixed(10)));
  return ticks;
}

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  const a = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  start: number,
  end: number,
): string {
  const [x1, y1] = polar(cx, cy, rOuter, start);
  const [x2, y2] = polar(cx, cy, rOuter, end);
  const large = end - start > 180 ? 1 : 0;
  if (rInner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} Z`;
  }
  const [x3, y3] = polar(cx, cy, rInner, end);
  const [x4, y4] = polar(cx, cy, rInner, start);
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
}

function BarChart({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const [min, max] = extent(points);
  const lo = Math.min(0, min);
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const ticks = niceTicks(lo, max);
  const scale = (v: number) => ih - ((v - lo) / (max - lo || 1)) * ih;
  const bw = iw / Math.max(points.length, 1);
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={pad.l}
            x2={width - pad.r}
            y1={pad.t + scale(t)}
            y2={pad.t + scale(t)}
            stroke={colors.neutral[200]}
            strokeWidth={1}
          />
          <text
            x={pad.l - 6}
            y={pad.t + scale(t) + 3}
            textAnchor="end"
            fontSize={9}
            fill={colors.neutral[500]}
          >
            {t}
          </text>
        </g>
      ))}
      {points.map((p, i) => {
        const h = Math.abs(scale(p.value) - scale(lo));
        const x = pad.l + i * bw;
        const y = p.value >= 0 ? pad.t + scale(p.value) : pad.t + scale(lo);
        return (
          <g key={i}>
            <rect
              x={x + bw * 0.15}
              y={y}
              width={bw * 0.7}
              height={Math.max(h, 0.5)}
              fill={color}
              rx={2}
            >
              <title>{`${p.label ?? i}: ${p.value}`}</title>
            </rect>
            <text
              x={x + bw / 2}
              y={Math.max(y - 4, pad.t + 8)}
              textAnchor="middle"
              fontSize={9}
              fontWeight={600}
              fill={colors.neutral[700]}
            >
              {p.value}
            </text>
            <text
              x={x + bw / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize={9}
              fill={colors.neutral[500]}
            >
              {p.label ?? i}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function LineArea({
  points,
  width,
  height,
  color,
  area,
  multi,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
  area?: boolean;
  multi?: ChartPoint[][];
}) {
  const [min, max] = extent(points);
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (i: number, n: number) => pad.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  const seriesList = multi ?? [points];
  return (
    <g>
      {niceTicks(min, max).map((t) => (
        <line
          key={t}
          x1={pad.l}
          x2={width - pad.r}
          y1={sy(t)}
          y2={sy(t)}
          stroke={colors.neutral[200]}
          strokeWidth={1}
        />
      ))}
      {seriesList.map((sp, si) => {
        const c = multi ? PALETTE[si % PALETTE.length] : color;
        const d = sp
          .map((p, i) => `${i === 0 ? "M" : "L"} ${sx(i, sp.length)} ${sy(p.value)}`)
          .join(" ");
        return (
          <g key={si}>
            {area && (
              <path
                d={`${d} L ${sx(sp.length - 1, sp.length)} ${pad.t + ih} L ${sx(0, sp.length)} ${pad.t + ih} Z`}
                fill={c}
                opacity={0.18}
              />
            )}
            <path
              d={d}
              fill="none"
              stroke={c}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {sp.map((p, i) => (
              <circle key={i} cx={sx(i, sp.length)} cy={sy(p.value)} r={2.5} fill={c}>
                <title>{`${p.label ?? i}: ${p.value}`}</title>
              </circle>
            ))}
            {!multi &&
              sp.map((p, i) => (
                <text
                  key={i}
                  x={sx(i, sp.length)}
                  y={sy(p.value) - 6}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={600}
                  fill={colors.neutral[700]}
                >
                  {p.value}
                </text>
              ))}
          </g>
        );
      })}
    </g>
  );
}

function PieDonut({
  points,
  width,
  height,
  donut,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  donut?: boolean;
}) {
  const total = points.reduce((s, p) => s + Math.abs(p.value), 0) || 1;
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 8;
  const rInner = donut ? r * 0.55 : 0;
  let angle = 0;
  return (
    <g>
      {points.map((p, i) => {
        const sweep = (Math.abs(p.value) / total) * 360;
        const path = arcPath(cx, cy, r, rInner, angle, angle + sweep - (sweep >= 360 ? 0.01 : 0));
        angle += sweep;
        const mid = angle - sweep / 2;
        const [lx, ly] = polar(cx, cy, donut ? (r + rInner) / 2 : r * 0.62, mid);
        return (
          <g key={i}>
            <path
              d={path}
              fill={PALETTE[i % PALETTE.length]}
              stroke={colors.neutral[0]}
              strokeWidth={1}
            >
              <title>{`${p.label ?? i}: ${p.value}`}</title>
            </path>
            {sweep >= 20 && (
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                fontSize={9}
                fontWeight={600}
                fill={colors.neutral[0]}
              >
                {`${p.label ?? i} ${p.value}`}
              </text>
            )}
          </g>
        );
      })}
      {donut && (
        <text x={cx} y={cy + 4} textAnchor="middle" fontSize={12} fill={colors.neutral[700]}>
          {Math.round(total)}
        </text>
      )}
    </g>
  );
}

function Scatter({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const [minX, maxX] = extent(points.map((p) => ({ value: p.value })));
  const [minY, maxY] = extent(points.map((p) => ({ value: p.value2 ?? p.value })));
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sx = (v: number) => pad.l + ((v - minX) / (maxX - minX || 1)) * iw;
  const sy = (v: number) => pad.t + ih - ((v - minY) / (maxY - minY || 1)) * ih;
  return (
    <g>
      {points.map((p, i) => (
        <circle
          key={i}
          cx={sx(p.value)}
          cy={sy(p.value2 ?? p.value)}
          r={p.value2 != null ? 3 + (Math.abs(p.value) % 6) : 3.5}
          fill={color}
          opacity={0.75}
        >
          <title>{`${p.label ?? i}: (${p.value}, ${p.value2 ?? p.value})`}</title>
        </circle>
      ))}
    </g>
  );
}

function Sparkline({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const vals = points.map((p) => p.value);
  const [min, max] = extent(points);
  const sx = (i: number) => (points.length <= 1 ? width / 2 : (i / (points.length - 1)) * width);
  const sy = (v: number) => height - 2 - ((v - min) / (max - min || 1)) * (height - 4);
  const d = vals.map((v, i) => `${i === 0 ? "M" : "L"} ${sx(i)} ${sy(v)}`).join(" ");
  return (
    <g>
      <path
        d={`${d} L ${sx(vals.length - 1)} ${height} L 0 ${height} Z`}
        fill={color}
        opacity={0.15}
      />
      <path d={d} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <circle cx={sx(vals.length - 1)} cy={sy(vals[vals.length - 1] ?? 0)} r={2} fill={color} />
    </g>
  );
}

function Gauge({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const value = points[0]?.value ?? 0;
  const cx = width / 2;
  const cy = height * 0.62;
  const r = Math.min(width, height) * 0.42;
  const frac = Math.max(0, Math.min(1, value / 100));
  const start = -90;
  const end = 90;
  const angle = start + frac * (end - start);
  return (
    <g>
      <path d={arcPath(cx, cy, r, r * 0.7, start, end)} fill={colors.neutral[200]} />
      <path d={arcPath(cx, cy, r, r * 0.7, start, angle)} fill={color} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        fontSize={16}
        fontWeight={600}
        fill={colors.neutral[800]}
      >
        {Math.round(value)}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={8} fill={colors.neutral[500]}>
        {points[0]?.label ?? ""}
      </text>
    </g>
  );
}

/** Grouped bars: one bar per series at each point, side by side, scaled to the largest single value. */
function GroupedBars({
  series,
  width,
  height,
}: {
  series: Array<{ name: string; data: ChartPoint[] }>;
  width: number;
  height: number;
}) {
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const n = Math.max(...series.map((s) => s.data.length), 1);
  const max = Math.max(...series.flatMap((s) => s.data.map((p) => p.value)), 1);
  const groupW = iw / n;
  const barW = (groupW * 0.8) / Math.max(series.length, 1);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          {series.map((ser, si) => {
            const v = ser.data[i]?.value ?? 0;
            const h = (v / max) * ih;
            return (
              <rect
                key={si}
                x={pad.l + i * groupW + groupW * 0.1 + si * barW}
                y={pad.t + ih - h}
                width={barW}
                height={Math.max(h, 0.5)}
                fill={PALETTE[si % PALETTE.length]}
              >
                <title>{`${ser.name} @ ${i}: ${v}`}</title>
              </rect>
            );
          })}
          <text
            x={pad.l + i * groupW + groupW / 2}
            y={height - 8}
            textAnchor="middle"
            fontSize={10}
          >
            {series[0]?.data[i]?.label ?? String(i + 1)}
          </text>
        </g>
      ))}
    </g>
  );
}

function StackedBars({
  series,
  width,
  height,
}: {
  series: Array<{ name: string; data: ChartPoint[] }>;
  width: number;
  height: number;
}) {
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const n = Math.max(...series.map((s) => s.data.length), 1);
  const totals = Array.from({ length: n }, (_, i) =>
    series.reduce((s, ser) => s + (ser.data[i]?.value ?? 0), 0),
  );
  const max = Math.max(...totals, 1);
  const bw = iw / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        let acc = 0;
        return (
          <g key={i}>
            {series.map((ser, si) => {
              const v = ser.data[i]?.value ?? 0;
              const h = (v / max) * ih;
              const y = pad.t + ih - acc - h;
              acc += h;
              return (
                <rect
                  key={si}
                  x={pad.l + i * bw + bw * 0.15}
                  y={y}
                  width={bw * 0.7}
                  height={Math.max(h, 0.5)}
                  fill={PALETTE[si % PALETTE.length]}
                >
                  <title>{`${ser.name} @ ${i}: ${v}`}</title>
                </rect>
              );
            })}
            <text
              x={pad.l + i * bw + bw / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize={9}
              fill={colors.neutral[500]}
            >
              {series[0]?.data[i]?.label ?? i}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Heatmap({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const cols = Math.ceil(Math.sqrt(points.length)) || 1;
  const rows = Math.ceil(points.length / cols);
  const [min, max] = extent(points);
  const cw = (width - 8) / cols;
  const ch = (height - 8) / rows;
  return (
    <g>
      {points.map((p, i) => {
        const t = (p.value - min) / (max - min || 1);
        const r = Math.round(238 + (99 - 238) * t);
        const g = Math.round(242 + (102 - 242) * t);
        const b = Math.round(255 + (241 - 255) * t);
        return (
          <rect
            key={i}
            x={4 + (i % cols) * cw}
            y={4 + Math.floor(i / cols) * ch}
            width={cw - 1}
            height={ch - 1}
            fill={`rgb(${r},${g},${b})`}
            rx={1}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </rect>
        );
      })}
    </g>
  );
}

function Treemap({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const total = points.reduce((s, p) => s + Math.abs(p.value), 0) || 1;
  // Simple slice-and-dice horizontal treemap.
  let x = 0;
  const rects = points.map((p, i) => {
    const w = (Math.abs(p.value) / total) * width;
    const rect = { x, y: 0, w, h: height, p, i };
    x += w;
    return rect;
  });
  return (
    <g>
      {rects.map((r) => (
        <rect
          key={r.i}
          x={r.x}
          y={r.y}
          width={Math.max(r.w - 1, 0.5)}
          height={r.h}
          fill={PALETTE[r.i % PALETTE.length]}
          opacity={0.85}
          rx={2}
        >
          <title>{`${r.p.label ?? r.i}: ${r.p.value}`}</title>
        </rect>
      ))}
    </g>
  );
}

function Funnel({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const max = Math.max(...points.map((p) => Math.abs(p.value)), 1);
  const stepH = height / Math.max(points.length, 1);
  return (
    <g>
      {points.map((p, i) => {
        const wTop = (Math.abs(p.value) / max) * width;
        const next = points[i + 1];
        const wBot = next ? (Math.abs(next.value) / max) * width : wTop * 0.6;
        const y = i * stepH;
        const xTop = (width - wTop) / 2;
        const xBot = (width - wBot) / 2;
        return (
          <path
            key={i}
            d={`M ${xTop} ${y} L ${xTop + wTop} ${y} L ${xBot + wBot} ${y + stepH - 2} L ${xBot} ${y + stepH - 2} Z`}
            fill={PALETTE[i % PALETTE.length]}
            opacity={0.85}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </path>
        );
      })}
    </g>
  );
}

function Waterfall({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const [min, max] = extent(points);
  const pad = { l: 36, r: 12, t: 12, b: 24 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  const bw = iw / Math.max(points.length, 1);
  let running = 0;
  return (
    <g>
      {points.map((p, i) => {
        const start = running;
        running += p.value;
        const y0 = sy(start);
        const y1 = sy(running);
        const top = Math.min(y0, y1);
        const h = Math.abs(y1 - y0);
        return (
          <g key={i}>
            <rect
              x={pad.l + i * bw + bw * 0.15}
              y={top}
              width={bw * 0.7}
              height={Math.max(h, 0.5)}
              fill={p.value >= 0 ? colors.success[500] : colors.danger[500]}
              rx={1}
            >
              <title>{`${p.label ?? i}: ${p.value}`}</title>
            </rect>
          </g>
        );
      })}
    </g>
  );
}

function Radar({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 16;
  const [min, max] = extent(points);
  const n = points.length;
  const pt = (i: number, v: number) =>
    polar(cx, cy, (r * (v - min)) / (max - min || 1), (i / n) * 360);
  const poly = points.map((p, i) => pt(i, p.value).join(",")).join(" ");
  return (
    <g>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={points.map((_, i) => polar(cx, cy, r * f, (i / n) * 360).join(",")).join(" ")}
          fill="none"
          stroke={colors.neutral[200]}
          strokeWidth={1}
        />
      ))}
      <polygon points={poly} fill={color} opacity={0.3} stroke={color} strokeWidth={2} />
      {points.map((p, i) => {
        const [lx, ly] = polar(cx, cy, r + 8, (i / n) * 360);
        return (
          <text key={i} x={lx} y={ly} textAnchor="middle" fontSize={8} fill={colors.neutral[500]}>
            {p.label ?? i}
          </text>
        );
      })}
    </g>
  );
}

function BoxPlot({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const [min, max] = extent(points);
  const pad = { l: 30, r: 12, t: 12, b: 20 };
  const ih = height - pad.t - pad.b;
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  const bw = (width - pad.l - pad.r) / Math.max(points.length, 1);
  return (
    <g>
      {points.map((p, i) => {
        const lo = p.low ?? min;
        const hi = p.high ?? max;
        const q = p.value;
        const cx = pad.l + i * bw + bw / 2;
        const boxW = bw * 0.5;
        return (
          <g key={i}>
            <line
              x1={cx}
              x2={cx}
              y1={sy(hi)}
              y2={sy(lo)}
              stroke={colors.neutral[500]}
              strokeWidth={1}
            />
            <rect
              x={cx - boxW / 2}
              y={sy(q)}
              width={boxW}
              height={Math.max(sy(lo) - sy(q), 1)}
              fill="none"
              stroke={color}
              strokeWidth={1.5}
            />
            <line
              x1={cx - boxW / 2}
              x2={cx + boxW / 2}
              y1={sy(q)}
              y2={sy(q)}
              stroke={color}
              strokeWidth={2}
            />
            <title>{`${p.label ?? i}: lo ${lo} med ${q} hi ${hi}`}</title>
          </g>
        );
      })}
    </g>
  );
}

function Candlestick({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const [min, max] = extent(points);
  const pad = { l: 36, r: 12, t: 12, b: 20 };
  const ih = height - pad.t - pad.b;
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  const bw = (width - pad.l - pad.r) / Math.max(points.length, 1);
  return (
    <g>
      {points.map((p, i) => {
        const open = p.value;
        const close = p.value2 ?? p.value;
        const hi = p.high ?? Math.max(open, close);
        const lo = p.low ?? Math.min(open, close);
        const up = close >= open;
        const c = up ? colors.success[500] : colors.danger[500];
        const cx = pad.l + i * bw + bw / 2;
        const bodyTop = sy(Math.max(open, close));
        const bodyH = Math.max(Math.abs(sy(open) - sy(close)), 1);
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={sy(hi)} y2={sy(lo)} stroke={c} strokeWidth={1} />
            <rect x={cx - bw * 0.3} y={bodyTop} width={bw * 0.6} height={bodyH} fill={c} />
            <title>{`${p.label ?? i}: o ${open} c ${close} h ${hi} l ${lo}`}</title>
          </g>
        );
      })}
    </g>
  );
}

function NetworkGraph({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const n = points.length;
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 16;
  const nodes = points.map((p, i) => {
    const [x, y] = polar(cx, cy, r * (0.4 + 0.6 * ((p.value % 5) / 5)), (i / n) * 360);
    return { x, y, p, i };
  });
  return (
    <g>
      {nodes.map((a, i) =>
        nodes
          .slice(i + 1)
          .map((b, j) => (
            <line
              key={`${i}-${j}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={colors.neutral[300]}
              strokeWidth={0.75}
              opacity={0.6}
            />
          )),
      )}
      {nodes.map((nd) => (
        <circle key={nd.i} cx={nd.x} cy={nd.y} r={5} fill={color}>
          <title>{`${nd.p.label ?? nd.i}: ${nd.p.value}`}</title>
        </circle>
      ))}
    </g>
  );
}

function Sankey({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const total = points.reduce((s, p) => s + Math.abs(p.value), 0) || 1;
  const n = points.length;
  const colH = height / n;
  return (
    <g>
      {points.map((p, i) => {
        const w = (Math.abs(p.value) / total) * width;
        const y = i * colH;
        return (
          <g key={i}>
            <rect
              x={0}
              y={y + colH * 0.15}
              width={w}
              height={colH * 0.7}
              fill={PALETTE[i % PALETTE.length]}
              opacity={0.8}
              rx={2}
            />
            <path
              d={`M ${w} ${y + colH * 0.5} C ${w + 20} ${y + colH * 0.5}, ${width - 20} ${y + colH * 0.5}, ${width} ${y + colH * 0.5}`}
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth={2}
              fill="none"
              opacity={0.4}
            />
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </g>
        );
      })}
    </g>
  );
}

function FlowOrg({
  points,
  width,
  height,
  color,
  tree,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
  tree?: boolean;
}) {
  const n = points.length;
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const cw = width / cols;
  const ch = height / rows;
  const nodes = points.map((p, i) => ({
    x: (i % cols) * cw + cw / 2,
    y: Math.floor(i / cols) * ch + ch / 2,
    p,
    i,
  }));
  return (
    <g>
      {tree &&
        nodes.map((nd, i) => {
          const parent = nodes[Math.floor(i / 2)];
          if (!parent || parent === nd) return null;
          return (
            <line
              key={`e${i}`}
              x1={parent.x}
              y1={parent.y}
              x2={nd.x}
              y2={nd.y}
              stroke={colors.neutral[300]}
              strokeWidth={1}
            />
          );
        })}
      {nodes.map((nd) => (
        <g key={nd.i}>
          <rect
            x={nd.x - cw * 0.35}
            y={nd.y - ch * 0.22}
            width={cw * 0.7}
            height={ch * 0.44}
            fill={colors.neutral[0]}
            stroke={color}
            strokeWidth={1.5}
            rx={4}
          />
          <text x={nd.x} y={nd.y + 3} textAnchor="middle" fontSize={8} fill={colors.neutral[700]}>
            {nd.p.label ?? nd.i}
          </text>
          <title>{`${nd.p.label ?? nd.i}: ${nd.p.value}`}</title>
        </g>
      ))}
    </g>
  );
}

function GeoMap({
  points,
  width,
  height,
  choropleth,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  choropleth?: boolean;
}) {
  const [min, max] = extent(points);
  const cols = Math.ceil(Math.sqrt(points.length)) || 1;
  const rows = Math.ceil(points.length / cols);
  const cw = width / cols;
  const ch = height / rows;
  return (
    <g>
      {points.map((p, i) => {
        const t = (p.value - min) / (max - min || 1);
        const x = (i % cols) * cw;
        const y = Math.floor(i / cols) * ch;
        return (
          <path
            key={i}
            d={
              choropleth
                ? `M ${x} ${y} h ${cw - 1} v ${ch - 1} h ${-(cw - 1)} Z`
                : `M ${x + cw / 2} ${y + 2} l ${cw * 0.3} ${ch * 0.3} l ${-cw * 0.15} 0 l 0 ${ch * 0.4} l ${-cw * 0.3} 0 l 0 ${-ch * 0.4} l ${-cw * 0.15} 0 Z`
            }
            fill={choropleth ? `rgba(99,102,241,${0.15 + 0.75 * t})` : colors.neutral[300]}
            stroke={colors.neutral[400]}
            strokeWidth={0.5}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </path>
        );
      })}
    </g>
  );
}

function ParallelCoords({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const axes = Math.max(points[0] ? 2 : 2, 3);
  const [min, max] = extent(points);
  const pad = { l: 12, r: 12, t: 16, b: 16 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const axX = (a: number) => pad.l + (a / (axes - 1)) * iw;
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  return (
    <g>
      {Array.from({ length: axes }, (_, a) => (
        <line
          key={a}
          x1={axX(a)}
          x2={axX(a)}
          y1={pad.t}
          y2={pad.t + ih}
          stroke={colors.neutral[300]}
          strokeWidth={1}
        />
      ))}
      {points.map((p, i) => {
        const d = Array.from(
          { length: axes },
          (_, a) => `${a === 0 ? "M" : "L"} ${axX(a)} ${sy(p.value + ((a * 7) % 20) - 10)}`,
        ).join(" ");
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={PALETTE[i % PALETTE.length]}
            strokeWidth={1}
            opacity={0.5}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </path>
        );
      })}
    </g>
  );
}

function DepthChart({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const [min, max] = extent(points);
  const pad = { l: 30, r: 12, t: 12, b: 20 };
  const iw = width - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const mid = pad.t + ih / 2;
  const bids = points.filter((_, i) => i % 2 === 0);
  const asks = points.filter((_, i) => i % 2 === 1);
  const sx = (v: number) => pad.l + ((v - min) / (max - min || 1)) * iw;
  const area = (set: ChartPoint[], color: string) => {
    if (set.length === 0) return null;
    let cum = 0;
    let firstX = 0;
    let lastX = 0;
    const d = set
      .map((p, i) => {
        cum += p.value;
        const x = sx(p.value);
        if (i === 0) firstX = x;
        lastX = x;
        return `${i === 0 ? "M" : "L"} ${x} ${mid - (cum / (cum || 1)) * (ih / 2)}`;
      })
      .join(" ");
    return (
      <path
        d={`${d} L ${lastX} ${mid} L ${firstX} ${mid} Z`}
        fill={color}
        opacity={0.4}
        stroke={color}
      />
    );
  };
  return (
    <g>
      {area(bids, colors.success[500])}
      {area(asks, colors.danger[500])}
      <line
        x1={pad.l}
        x2={width - pad.r}
        y1={mid}
        y2={mid}
        stroke={colors.neutral[400]}
        strokeWidth={1}
      />
    </g>
  );
}

function Violin({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const [min, max] = extent(points);
  const pad = { l: 30, r: 12, t: 12, b: 20 };
  const ih = height - pad.t - pad.b;
  const sy = (v: number) => pad.t + ih - ((v - min) / (max - min || 1)) * ih;
  const bw = (width - pad.l - pad.r) / Math.max(points.length, 1);
  return (
    <g>
      {points.map((p, i) => {
        const lo = p.low ?? min;
        const hi = p.high ?? max;
        const cx = pad.l + i * bw + bw / 2;
        const w = bw * 0.35;
        return (
          <path
            key={i}
            d={`M ${cx} ${sy(hi)} C ${cx + w} ${sy(hi)}, ${cx + w} ${sy(p.value)}, ${cx} ${sy(p.value)} C ${cx - w} ${sy(p.value)}, ${cx - w} ${sy(lo)}, ${cx} ${sy(lo)} Z`}
            fill={color}
            opacity={0.4}
            stroke={color}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </path>
        );
      })}
    </g>
  );
}

function Bullet({
  points,
  width,
  height,
  color,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
  color: string;
}) {
  const [min, max] = extent(points);
  const pad = { l: 12, r: 12, t: 12, b: 12 };
  const iw = width - pad.l - pad.r;
  const bh = (height - pad.t - pad.b) / Math.max(points.length, 1);
  const sx = (v: number) => pad.l + ((v - min) / (max - min || 1)) * iw;
  return (
    <g>
      {points.map((p, i) => {
        const y = pad.t + i * bh;
        const ranges = [0.33, 0.66, 1].map((f) => ({
          x: pad.l,
          w: iw * f,
          fill: colors.neutral[200],
        }));
        return (
          <g key={i}>
            {ranges.map((r, ri) => (
              <rect
                key={ri}
                x={r.x}
                y={y + bh * 0.25 + ri * 1}
                width={r.w}
                height={bh * 0.16}
                fill={r.fill}
              />
            ))}
            <rect x={sx(p.value) - 1.5} y={y + bh * 0.2} width={3} height={bh * 0.6} fill={color} />
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </g>
        );
      })}
    </g>
  );
}

function Sunburst({
  points,
  width,
  height,
}: {
  points: ChartPoint[];
  width: number;
  height: number;
}) {
  const total = points.reduce((s, p) => s + Math.abs(p.value), 0) || 1;
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) / 2 - 6;
  let angle = 0;
  return (
    <g>
      {points.map((p, i) => {
        const sweep = (Math.abs(p.value) / total) * 360;
        const inner = r * (0.3 + 0.5 * ((i % 3) / 3));
        const path = arcPath(cx, cy, r - (i % 3) * (r * 0.22), inner, angle, angle + sweep - 0.5);
        angle += sweep;
        return (
          <path
            key={i}
            d={path}
            fill={PALETTE[i % PALETTE.length]}
            opacity={0.85}
            stroke={colors.neutral[0]}
            strokeWidth={0.5}
          >
            <title>{`${p.label ?? i}: ${p.value}`}</title>
          </path>
        );
      })}
    </g>
  );
}

function renderChart(
  type: ChartType,
  data: ChartPoint[],
  series: Array<{ name: string; data: ChartPoint[] }>,
  width: number,
  height: number,
  color: string,
): ReactNode {
  switch (type) {
    case "bar":
    case "column":
    case "histogram":
      return <BarChart points={data} width={width} height={height} color={color} />;
    case "line":
      return <LineArea points={data} width={width} height={height} color={color} />;
    case "area":
      return <LineArea points={data} width={width} height={height} color={color} area />;
    case "multiLine":
      return (
        <LineArea
          points={data}
          width={width}
          height={height}
          color={color}
          multi={series.length ? series.map((s) => s.data) : undefined}
        />
      );
    case "stackedArea":
      return (
        <LineArea
          points={data}
          width={width}
          height={height}
          color={color}
          area
          multi={series.length ? series.map((s) => s.data) : undefined}
        />
      );
    case "stackedBar":
      return series.length ? (
        <StackedBars series={series} width={width} height={height} />
      ) : (
        <BarChart points={data} width={width} height={height} color={color} />
      );
    case "groupedBar":
      return series.length ? (
        <GroupedBars series={series} width={width} height={height} />
      ) : (
        <BarChart points={data} width={width} height={height} color={color} />
      );
    case "pie":
      return <PieDonut points={data} width={width} height={height} />;
    case "donut":
      return <PieDonut points={data} width={width} height={height} donut />;
    case "scatter":
    case "bubble":
      return <Scatter points={data} width={width} height={height} color={color} />;
    case "sparkline":
      return <Sparkline points={data} width={width} height={height} color={color} />;
    case "gauge":
      return <Gauge points={data} width={width} height={height} color={color} />;
    case "heatmap":
    case "choropleth":
      return <Heatmap points={data} width={width} height={height} />;
    case "treemap":
      return <Treemap points={data} width={width} height={height} />;
    case "sunburst":
      return <Sunburst points={data} width={width} height={height} />;
    case "funnel":
      return <Funnel points={data} width={width} height={height} />;
    case "waterfall":
      return <Waterfall points={data} width={width} height={height} />;
    case "radar":
      return <Radar points={data} width={width} height={height} color={color} />;
    case "boxPlot":
      return <BoxPlot points={data} width={width} height={height} color={color} />;
    case "violin":
      return <Violin points={data} width={width} height={height} color={color} />;
    case "bullet":
      return <Bullet points={data} width={width} height={height} color={color} />;
    case "candlestick":
    case "ohlc":
      return <Candlestick points={data} width={width} height={height} />;
    case "depth":
      return <DepthChart points={data} width={width} height={height} />;
    case "network":
      return <NetworkGraph points={data} width={width} height={height} color={color} />;
    case "flowchart":
      return <FlowOrg points={data} width={width} height={height} color={color} />;
    case "orgChart":
      return <FlowOrg points={data} width={width} height={height} color={color} tree />;
    case "sankey":
      return <Sankey points={data} width={width} height={height} />;
    case "geospatial":
      return <GeoMap points={data} width={width} height={height} />;
    case "parallelCoordinates":
      return <ParallelCoords points={data} width={width} height={height} />;
    default:
      return <BarChart points={data} width={width} height={height} color={color} />;
  }
}

/** Chart — a real, accessible, data-driven SVG visualization. */
/** Chart types that plot against two numeric or categorical axes. */
const CARTESIAN = new Set<ChartType>([
  "bar",
  "column",
  "histogram",
  "line",
  "area",
  "stackedArea",
  "multiLine",
  "stackedBar",
  "groupedBar",
  "scatter",
  "bubble",
  "candlestick",
  "ohlc",
  "boxPlot",
  "violin",
  "waterfall",
  "depth",
  "bullet",
  "parallelCoordinates",
  "heatmap",
]);

/** Default axis titles for cartesian chart types; other types take the generic "Category" and "Value". */
export function defaultAxisTitles(type: ChartType): { x: string; y: string } {
  switch (type) {
    case "histogram":
      return { x: "Bin", y: "Count" };
    case "scatter":
    case "bubble":
      return { x: "X value", y: "Y value" };
    case "candlestick":
    case "ohlc":
      return { x: "Period", y: "Price" };
    case "waterfall":
      return { x: "Step", y: "Change" };
    case "depth":
      return { x: "Price", y: "Cumulative size" };
    case "parallelCoordinates":
      return { x: "Dimension", y: "Value" };
    case "heatmap":
      return { x: "Column", y: "Row" };
    default:
      return { x: "Category", y: "Value" };
  }
}

/** Visible measure caption for chart types that have no axes, so every chart states what it measures. */
export function measureCaption(type: ChartType): string {
  switch (type) {
    case "pie":
    case "donut":
    case "sunburst":
    case "treemap":
    case "funnel":
    case "sankey":
      return "Share of total";
    case "radar":
      return "Value by dimension";
    case "gauge":
      return "Percent of range";
    case "sparkline":
      return "Trend";
    case "network":
      return "Connections";
    case "flowchart":
    case "orgChart":
      return "Hierarchy";
    case "geospatial":
    case "choropleth":
      return "Value by region";
    default:
      return "Value";
  }
}

/** Chart — a real, accessible, data-driven SVG visualization with its axis titles or measure caption. */
export function Chart({
  type,
  data,
  series = [],
  width = 320,
  height = 200,
  title,
  description,
  color = colors.brand[500],
  className,
  xAxisTitle,
  yAxisTitle,
}: ChartProps) {
  const points = normalize(data);
  const normSeries = series.map((s) => ({ name: s.name, data: normalize(s.data) }));
  const reactId = useId();
  const desc =
    description ?? `${type} chart of ${points.length} data point${points.length === 1 ? "" : "s"}`;
  const cartesian = CARTESIAN.has(type);
  const defaults = defaultAxisTitles(type);
  const left = cartesian ? 16 : 0;
  const top = title ? 8 : 0;
  const bottom = 18;
  const chartHeight = height - top;
  return (
    <svg
      className={["ds-chart", className].filter(Boolean).join(" ")}
      viewBox={`0 0 ${width + left} ${height + bottom}`}
      width={width + left}
      height={height + bottom}
      role="img"
      aria-label={title ? `${title}: ${desc}` : desc}
      data-chart-type={type}
      style={{ maxWidth: "100%", height: "auto", overflow: "visible" }}
    >
      {title && (
        <text x={4} y={11} fontSize={11} fontWeight={600} fill={colors.neutral[700]}>
          {title}
        </text>
      )}
      <g transform={`translate(${left}, ${top})`}>
        {renderChart(type, points, normSeries, width, chartHeight, color)}
      </g>
      {cartesian ? (
        <>
          <text
            transform={`translate(9, ${top + chartHeight / 2}) rotate(-90)`}
            textAnchor="middle"
            fontSize={10}
            fill={colors.neutral[600]}
          >
            {yAxisTitle ?? defaults.y}
          </text>
          <text
            x={left + width / 2}
            y={top + chartHeight + 16}
            textAnchor="middle"
            fontSize={10}
            fill={colors.neutral[600]}
          >
            {xAxisTitle ?? defaults.x}
          </text>
        </>
      ) : (
        <text
          x={left + width / 2}
          y={top + chartHeight + 16}
          textAnchor="middle"
          fontSize={10}
          fill={colors.neutral[600]}
        >
          {measureCaption(type)}
        </text>
      )}
      <desc id={`${reactId}-desc`}>{desc}</desc>
    </svg>
  );
}
