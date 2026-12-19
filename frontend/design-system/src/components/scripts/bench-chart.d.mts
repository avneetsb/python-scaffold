export const DEFAULT_FRAME_BUDGET_MS: number;

export interface BenchSeries {
  points: { x: number; y: number }[];
  xScale: { domainMin: number; domainMax: number; rangeMin: number; rangeMax: number };
  yScale: { domainMin: number; domainMax: number; rangeMin: number; rangeMax: number };
}

export function makeSeries(n: number): BenchSeries;

export interface BenchResult {
  n: number;
  runs: number;
  medianMs: number;
  maxMs: number;
  pixels: number;
}

export function benchChart<C>(args: {
  draw: (
    ctx: C,
    points: BenchSeries["points"],
    xScale: BenchSeries["xScale"],
    yScale: BenchSeries["yScale"],
    color: string,
  ) => number;
  ctx: C;
  n?: number;
  runs?: number;
  color?: string;
}): BenchResult;

export function frameBudgetGate(
  result: { medianMs: number },
  budgetMs?: number,
): { pass: boolean; medianMs: number; budgetMs: number };
