import { money, sum } from "../../finance/money";
import { containerRule } from "../kernels/responsive";
import { signedMoneyText } from "./backtest-figures";

const CONTAINER_NAME = "walk-forward-results-table";
const CONTAINER_CSS = [
  "[data-walk-forward-root] .ds-walk-forward-scroll { overflow-x: auto; }",
  "[data-walk-forward-root] table { border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-walk-forward-root] th, [data-walk-forward-root] td { padding: var(--ds-space-2); text-align: left; min-height: 44px; border-bottom: 1px solid var(--ds-border); }",
  "[data-walk-forward-root] td.ds-walk-forward-amount { text-align: right; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-walk-forward-root] th, [data-walk-forward-root] td { font-size: var(--ds-text-sm); }",
  ),
].join("\n");

/**
 * One walk-forward fold. Dates are ISO calendar days (YYYY-MM-DD), so their text order is their time order. The
 * result is out-of-sample only: null while the fold is still running.
 */
export interface WalkForwardFold {
  readonly trainStart: string;
  readonly trainEnd: string;
  readonly testStart: string;
  readonly testEnd: string;
  readonly outOfSampleNetMinor: number | null;
}

export interface WalkForwardResultsTableProps {
  folds?: readonly WalkForwardFold[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

/** Every problem in the folds: a test range that starts inside its training range is in-sample, not out-of-sample. */
function foldProblems(folds: readonly WalkForwardFold[]): string[] {
  const problems: string[] = [];
  folds.forEach((fold, i) => {
    if (fold.testStart <= fold.trainEnd) {
      problems.push(`fold ${i + 1} tests from ${fold.testStart}, inside its training range`);
    }
    if (fold.testEnd < fold.testStart) {
      problems.push(`fold ${i + 1} test range ends before it starts`);
    }
  });
  return problems;
}

/**
 * WalkForwardResultsTable: one row per walk-forward fold, with its training range, its out-of-sample test range and
 * its out-of-sample net P&L. Rows fill in as folds finish: a fold still running shows "Running" and is left out of the
 * totals. Only out-of-sample results are shown, so an in-sample result cannot be read as a result of the strategy
 * (research fin-backtest-presentation.md, fin-backtest.md).
 */
export function WalkForwardResultsTable({
  folds = [],
  currency = "USD",
  loading = false,
  error,
}: WalkForwardResultsTableProps) {
  const problems = foldProblems(folds);
  const finished = folds.filter((f) => f.outOfSampleNetMinor !== null);
  const finishedTotal = sum(
    finished.map((f) => money(f.outOfSampleNetMinor ?? 0, currency)),
    currency,
  );
  const positive = finished.filter((f) => (f.outOfSampleNetMinor ?? 0) > 0).length;
  const finishedWord = finished.length === 1 ? "fold" : "folds";
  const summary =
    finished.length === 0
      ? `0 of ${folds.length} ${folds.length === 1 ? "fold" : "folds"} finished. No fold has finished yet.`
      : `${finished.length} of ${folds.length} ${folds.length === 1 ? "fold" : "folds"} finished. Out-of-sample net P&L across finished folds ${signedMoneyText(finishedTotal.minor, currency)}. ${positive} of ${finished.length} finished ${finishedWord} positive.`;

  return (
    <div
      data-walk-forward-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Walk-forward results" aria-busy={loading}>
        {loading ? <p role="status">Loading walk-forward folds…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && folds.length === 0 ? <p>No walk-forward folds to show.</p> : null}
        {!loading && !error && problems.length > 0 ? (
          <div role="alert">
            <p>The folds overlap their training ranges, so no results are shown.</p>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!loading && !error && folds.length > 0 && problems.length === 0 ? (
          <>
            <p>{summary}</p>
            <div className="ds-walk-forward-scroll">
              <table>
                <caption>
                  Walk-forward folds: training range, out-of-sample test range and out-of-sample net
                  P&amp;L. Only out-of-sample results are shown.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Fold</th>
                    <th scope="col">Training range</th>
                    <th scope="col">Test range</th>
                    <th scope="col">Out-of-sample net P&amp;L</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {folds.map((fold, i) => (
                    <tr
                      key={`${fold.trainStart}-${fold.testStart}`}
                      data-state={fold.outOfSampleNetMinor === null ? "running" : "finished"}
                    >
                      <th scope="row">{i + 1}</th>
                      <td>{`${fold.trainStart} to ${fold.trainEnd}`}</td>
                      <td>{`${fold.testStart} to ${fold.testEnd}`}</td>
                      <td className="ds-walk-forward-amount">
                        {fold.outOfSampleNetMinor === null
                          ? "n/a"
                          : signedMoneyText(
                              money(fold.outOfSampleNetMinor, currency).minor,
                              currency,
                            )}
                      </td>
                      <td>{fold.outOfSampleNetMinor === null ? "Running" : "Finished"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
