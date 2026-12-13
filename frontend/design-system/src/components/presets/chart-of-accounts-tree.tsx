import { money, sum, type Money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "chart-of-accounts-tree";
const CONTAINER_CSS = [
  "[data-chart-of-accounts-tree-root] ul { list-style: none; margin: 0; padding: 0; }",
  "[data-chart-of-accounts-tree-root] ul ul { padding-inline-start: var(--ds-space-4); }",
  "[data-chart-of-accounts-tree-root] summary, [data-chart-of-accounts-tree-root] .chart-of-accounts-tree__row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ds-space-2); min-height: 44px; cursor: pointer; }",
  "[data-chart-of-accounts-tree-root] .chart-of-accounts-tree__code { font-variant-numeric: tabular-nums; color: var(--ds-text-muted); }",
  "[data-chart-of-accounts-tree-root] .chart-of-accounts-tree__marker { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-chart-of-accounts-tree-root] .chart-of-accounts-tree__balance { margin-inline-start: auto; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-chart-of-accounts-tree-root] ul ul { padding-inline-start: var(--ds-space-6); }",
  ),
].join("\n");

export type AccountKind = "asset" | "liability" | "equity" | "revenue" | "expense";

export interface ChartAccount {
  readonly code: string;
  readonly name: string;
  readonly kind: AccountKind;
  /** Posted balance of this account alone, in minor units, before its sub-accounts. */
  readonly balanceMinor: number;
  /** A control account is kept by its sub-accounts and is not open for manual entry. */
  readonly control?: boolean;
  readonly children?: readonly ChartAccount[];
}

const KIND_LABEL: Readonly<Record<AccountKind, string>> = {
  asset: "Asset",
  liability: "Liability",
  equity: "Equity",
  revenue: "Revenue",
  expense: "Expense",
};

/**
 * An account's balance with every sub-account rolled in: its own balance plus the rolled-up balance of each child.
 * The sum is exact in minor units (decision D8). Pure.
 */
export function rolledUpBalance(account: ChartAccount, currency: string): Money {
  const children = (account.children ?? []).map((child) => rolledUpBalance(child, currency));
  return sum([money(account.balanceMinor, currency), ...children], currency);
}

const DEFAULT_ACCOUNTS: readonly ChartAccount[] = [
  {
    code: "1000",
    name: "Assets",
    kind: "asset",
    balanceMinor: 0,
    children: [
      { code: "1010", name: "Cash at bank", kind: "asset", balanceMinor: 500000 },
      {
        code: "1100",
        name: "Trade receivables",
        kind: "asset",
        balanceMinor: 0,
        control: true,
        children: [
          { code: "1110", name: "Customer A", kind: "asset", balanceMinor: 75000 },
          { code: "1120", name: "Customer B", kind: "asset", balanceMinor: 50000 },
        ],
      },
    ],
  },
  {
    code: "2000",
    name: "Liabilities",
    kind: "liability",
    balanceMinor: 0,
    children: [
      {
        code: "2010",
        name: "Accounts payable",
        kind: "liability",
        balanceMinor: 0,
        control: true,
        children: [
          { code: "2011", name: "Broker A", kind: "liability", balanceMinor: 40000 },
          { code: "2012", name: "Broker B", kind: "liability", balanceMinor: 10000 },
        ],
      },
    ],
  },
];

export interface ChartOfAccountsTreeProps {
  accounts?: readonly ChartAccount[];
  currency?: string;
  label?: string;
}

function AccountNode({ account, currency }: { account: ChartAccount; currency: string }) {
  const balance = formatMoney(rolledUpBalance(account, currency));
  const children = account.children ?? [];
  const summary = (
    <>
      <span className="chart-of-accounts-tree__code">{account.code}</span>
      <span>{account.name}</span>
      <span className="chart-of-accounts-tree__marker">{KIND_LABEL[account.kind]}</span>
      {account.control ? (
        <span className="chart-of-accounts-tree__marker">
          Subledger only: not open for manual entry
        </span>
      ) : null}
      <span className="chart-of-accounts-tree__balance">{balance}</span>
    </>
  );
  return (
    <li>
      {children.length > 0 ? (
        <details open>
          <summary>{summary}</summary>
          <ul>
            {children.map((child) => (
              <AccountNode key={child.code} account={child} currency={currency} />
            ))}
          </ul>
        </details>
      ) : (
        <div className="chart-of-accounts-tree__row">{summary}</div>
      )}
    </li>
  );
}

/**
 * ChartOfAccountsTree: the chart of accounts as a nested tree with each account's balance rolled up from its
 * sub-accounts. Parent accounts are disclosure widgets (summary is focusable and toggles with Enter or Space). Control
 * accounts are marked "Subledger only" and say why they are not open for manual entry (research fin-ledger-ui).
 */
export function ChartOfAccountsTree({
  accounts = DEFAULT_ACCOUNTS,
  currency = "USD",
  label = "Chart of accounts",
}: ChartOfAccountsTreeProps) {
  return (
    <div
      data-chart-of-accounts-tree-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="chart-of-accounts-tree" label={label} aria-label={label}>
        <ul>
          {accounts.map((account) => (
            <AccountNode key={account.code} account={account} currency={currency} />
          ))}
        </ul>
      </DsSurface>
    </div>
  );
}
