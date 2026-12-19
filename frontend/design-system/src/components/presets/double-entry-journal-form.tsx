import { useId, useState } from "react";
import { fromDecimalString, money, subtract, sum, type Money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "double-entry-journal-form";
const CONTAINER_CSS = [
  "[data-double-entry-journal-form-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-double-entry-journal-form-root] table { width: 100%; border-collapse: collapse; }",
  "[data-double-entry-journal-form-root] th { text-align: start; font-size: var(--ds-text-sm); color: var(--ds-text-muted); }",
  "[data-double-entry-journal-form-root] td { padding: var(--ds-space-1) 0; }",
  "[data-double-entry-journal-form-root] input[type='text'] { min-height: 44px; min-width: 0; width: 100%; box-sizing: border-box; padding-inline: var(--ds-space-2); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font: inherit; }",
  "[data-double-entry-journal-form-root] input[type='text'].double-entry-journal-form__amount { text-align: end; font-variant-numeric: tabular-nums; }",
  "[data-double-entry-journal-form-root] .double-entry-journal-form__footer { display: flex; flex-wrap: wrap; gap: var(--ds-space-3); font-variant-numeric: tabular-nums; }",
  "[data-double-entry-journal-form-root] .double-entry-journal-form__actions { display: flex; flex-wrap: wrap; gap: var(--ds-space-3); }",
  "[data-double-entry-journal-form-root] button { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-3); border-radius: var(--ds-radius-md); border: 1px solid var(--ds-border-strong); background: var(--ds-surface); color: var(--ds-text); font: inherit; }",
  "[data-double-entry-journal-form-root] button:disabled { color: var(--ds-text-muted); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-double-entry-journal-form-root] th, [data-double-entry-journal-form-root] td { padding-inline: var(--ds-space-2); }",
  ),
].join("\n");

export interface JournalLineInput {
  readonly account: string;
  /** A decimal amount as typed, for example "1250.00"; blank means no debit. */
  readonly debit: string;
  /** A decimal amount as typed, for example "1250.00"; blank means no credit. */
  readonly credit: string;
}

export interface JournalPosting {
  readonly account: string;
  readonly debit: Money;
  readonly credit: Money;
}

export interface JournalCheck {
  readonly debits: Money;
  readonly credits: Money;
  /** Debits minus credits. Zero when the entry balances. */
  readonly difference: Money;
  /** Lines with an amount, in entry order. */
  readonly postings: readonly JournalPosting[];
  /** Every reason the entry cannot be posted, in line order. Empty when it can. */
  readonly problems: readonly string[];
}

function parseAmount(text: string, currency: string, line: number, problems: string[]): Money {
  if (text.trim() === "") return money(0, currency);
  try {
    const amount = fromDecimalString(text, currency);
    if (amount.minor < 0n) problems.push(`Line ${line}: amounts cannot be negative`);
    return amount;
  } catch {
    problems.push(`Line ${line}: amount must be a decimal amount in ${currency}`);
    return money(0, currency);
  }
}

/**
 * Exact debit and credit totals of a journal entry, the difference between them, and every problem that blocks
 * posting: an amount that does not parse or is negative, both a debit and a credit on one line, an amount with no
 * account, and fewer than two lines with amounts. Amounts are exact decimals in minor units (decision D8). Pure.
 */
export function checkJournal(lines: readonly JournalLineInput[], currency: string): JournalCheck {
  const problems: string[] = [];
  const postings: JournalPosting[] = [];
  lines.forEach((line, index) => {
    const number = index + 1;
    const debit = parseAmount(line.debit, currency, number, problems);
    const credit = parseAmount(line.credit, currency, number, problems);
    if (debit.minor !== 0n && credit.minor !== 0n) {
      problems.push(`Line ${number}: enter a debit or a credit, not both`);
    }
    if (debit.minor === 0n && credit.minor === 0n) return;
    if (line.account.trim() === "") problems.push(`Line ${number}: choose an account`);
    postings.push({ account: line.account.trim(), debit, credit });
  });
  if (postings.length < 2) problems.push("An entry needs at least two lines with amounts");
  const debits = sum(
    postings.map((p) => p.debit),
    currency,
  );
  const credits = sum(
    postings.map((p) => p.credit),
    currency,
  );
  return {
    debits,
    credits,
    difference: subtract(debits, credits),
    postings,
    problems,
  };
}

const BLANK_LINE: JournalLineInput = { account: "", debit: "", credit: "" };

const DEFAULT_LINES: readonly JournalLineInput[] = [
  { account: "Cash at bank", debit: "1250.00", credit: "" },
  { account: "Trade receivables", debit: "", credit: "1250.00" },
];

export interface DoubleEntryJournalFormProps {
  defaultLines?: readonly JournalLineInput[];
  currency?: string;
  label?: string;
  /** Receives the postings when the entry balances and is posted. */
  onPost?: (postings: readonly JournalPosting[]) => void;
}

/**
 * DoubleEntryJournalForm: a journal entry with one account, debit and credit per line. The footer shows the exact
 * debit and credit totals and reads Balanced or Off by X; Post is disabled until the entry balances and every problem
 * is fixed (research fin-ledger-ui, Blessing, Cynco). Lines are appended with Add line; nothing is removed.
 */
export function DoubleEntryJournalForm({
  defaultLines = DEFAULT_LINES,
  currency = "USD",
  label = "Journal entry",
  onPost,
}: DoubleEntryJournalFormProps) {
  const [lines, setLines] = useState<readonly JournalLineInput[]>(defaultLines);
  const [posted, setPosted] = useState(false);
  const ids = useId();
  const problemsId = `${ids}-problems`;

  const check = checkJournal(lines, currency);
  const balanced = check.difference.minor === 0n;
  const canPost = balanced && check.problems.length === 0;
  const off = balanced
    ? "Balanced"
    : `Off by ${formatMoney(money(check.difference.minor < 0n ? -check.difference.minor : check.difference.minor, currency))}`;

  const edit = (index: number, field: keyof JournalLineInput, value: string) => {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, [field]: value } : line)));
    setPosted(false);
  };

  return (
    <div
      data-double-entry-journal-form-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="double-entry-journal-form" label={label} aria-label={label}>
        <form onSubmit={(e) => e.preventDefault()}>
          <table>
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">Debit ({currency})</th>
                <th scope="col">Credit ({currency})</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={index}>
                  <td>
                    <input
                      type="text"
                      aria-label={`Line ${index + 1} account`}
                      value={line.account}
                      onChange={(e) => edit(index, "account", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="decimal"
                      className="double-entry-journal-form__amount"
                      aria-label={`Line ${index + 1} debit`}
                      value={line.debit}
                      onChange={(e) => edit(index, "debit", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="decimal"
                      className="double-entry-journal-form__amount"
                      aria-label={`Line ${index + 1} credit`}
                      value={line.credit}
                      onChange={(e) => edit(index, "credit", e.target.value)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {check.problems.length > 0 ? (
            <ul id={problemsId} aria-live="polite" className="ds-surface__empty">
              {check.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          ) : null}
          <div className="double-entry-journal-form__footer">
            <span>Debits {formatMoney(check.debits)}</span>
            <span>Credits {formatMoney(check.credits)}</span>
            <span aria-live="polite">{off}</span>
          </div>
          <div className="double-entry-journal-form__actions">
            <button type="button" onClick={() => setLines((prev) => [...prev, BLANK_LINE])}>
              Add line
            </button>
            <button
              type="button"
              disabled={!canPost}
              aria-describedby={check.problems.length > 0 ? problemsId : undefined}
              onClick={() => {
                onPost?.(check.postings);
                setPosted(true);
              }}
            >
              Post entry
            </button>
          </div>
          {posted ? <p role="status">Entry posted.</p> : null}
        </form>
      </DsSurface>
    </div>
  );
}
