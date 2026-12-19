import { useState, type ReactNode } from "react";
import { money } from "../../finance/money";
import { parseTradeCsv, type Trade } from "../../finance/tradebook";
import { FormField } from "../kernels/form-field";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "paste-based-trade-import";
const CONTAINER_CSS = [
  "[data-paste-based-trade-import-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-paste-based-trade-import-root] textarea { box-sizing: border-box; min-width: 0; width: 100%; min-height: 8rem; padding: var(--ds-space-2); font-family: var(--ds-font-mono); color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-paste-based-trade-import-root] button { justify-self: start; min-height: 44px; padding-inline: var(--ds-space-4); font: inherit; font-weight: var(--ds-weight-semibold); color: var(--ds-color-neutral-0); background: var(--ds-color-brand-600); border: 0; border-radius: var(--ds-radius-md); cursor: pointer; }",
  "[data-paste-based-trade-import-root] button:disabled { cursor: not-allowed; opacity: 0.6; }",
  '[data-paste-based-trade-import-root] [role="alert"] { color: var(--ds-color-danger-600); }',
  "[data-paste-based-trade-import-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-paste-based-trade-import-root] th, [data-paste-based-trade-import-root] td { padding: var(--ds-space-1) var(--ds-space-2); text-align: start; }",
  "[data-paste-based-trade-import-root] td:nth-child(n+5) { text-align: end; }",
  "[data-paste-based-trade-import-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-paste-based-trade-import-root] th, [data-paste-based-trade-import-root] td { padding: var(--ds-space-2) var(--ds-space-3); }",
  ),
].join("\n");

/** A two-row broker export with the header in the export's own column names. */
const SAMPLE_IMPORT_TEXT = [
  "Trade ID,Symbol,Side,Date,Quantity,Price,Fee,P&L,Tags",
  "T-2001,ACME,buy,2026-12-01,100,12.34,1.00,45.00,breakout",
  "T-2002,BETA,,2026-12-03,-50,40.00,0.50,,news",
].join("\n");

export interface PasteBasedTradeImportProps {
  currency?: string;
  label?: string;
  /** Pasted text to start with. The reader edits it. */
  initialText?: string;
  /** True while the parent is saving the trades: the import button is disabled and the status says so. */
  loading?: boolean;
  /** A failure reported by the parent, shown as an alert above the paste box. */
  error?: string;
  /** Called with the parsed trades when Import is pressed and the text has no problems. */
  onImport?: (trades: Trade[]) => void;
}

/**
 * PasteBasedTradeImport: paste CSV text (no file upload, plan D7). The header names the columns in any order. The
 * preview shows the trades that parse; every bad row is named. Import is all or nothing: it is enabled only when the
 * text has rows and no problems. A blank side is read from the sign of the quantity.
 */
export function PasteBasedTradeImport({
  currency = "USD",
  label = "Paste-based trade import",
  initialText = SAMPLE_IMPORT_TEXT,
  loading = false,
  error,
  onImport,
}: PasteBasedTradeImportProps) {
  const [text, setText] = useState(initialText);
  const result = parseTradeCsv(text, currency);
  const blank = text.trim() === "";
  const blocked = blank || result.errors.length > 0 || result.trades.length === 0 || loading;

  let status: string;
  if (loading) status = "Importing trades…";
  else if (blank) status = "Paste CSV text to preview trades.";
  else if (result.errors.length > 0)
    status = `Fix ${result.errors.length} ${result.errors.length === 1 ? "problem" : "problems"} before importing.`;
  else if (result.trades.length === 0) status = "No trade rows under the header.";
  else status = `Ready to import ${result.trades.length} trades.`;

  let preview: ReactNode = null;
  if (!blank && result.errors.length > 0)
    preview = (
      <ul role="alert">
        {result.errors.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    );
  if (result.trades.length > 0)
    preview = (
      <>
        {preview}
        <table aria-label="Trades to import">
          <thead>
            <tr>
              <th scope="col">Trade ID</th>
              <th scope="col">Symbol</th>
              <th scope="col">Side</th>
              <th scope="col">Date</th>
              <th scope="col">Quantity</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody>
            {result.trades.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.symbol}</td>
                <td>{t.side === "buy" ? "Buy" : "Sell"}</td>
                <td>{t.date}</td>
                <td>{t.qty.toString()}</td>
                <td>{formatMoney(money(t.priceMinor, currency))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );

  return (
    <div
      data-paste-based-trade-import-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="paste-based-trade-import" label={label} aria-label={label}>
        {error ? <p role="alert">{error}</p> : null}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!blocked) onImport?.(result.trades);
          }}
          noValidate
        >
          <FormField
            label="Trade rows (CSV with a header row)"
            description="Paste from your broker export. The header can list the columns in any order."
          >
            <textarea
              rows={6}
              spellCheck={false}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </FormField>
          <p role="status">{status}</p>
          {preview}
          <button type="submit" disabled={blocked}>
            Import trades
          </button>
        </form>
      </DsSurface>
    </div>
  );
}
