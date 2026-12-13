import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SAMPLE_TRADES, toTradeCsv, type Trade } from "../../finance/tradebook";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "trade-export-menu";
const CONTAINER_CSS = [
  "[data-trade-export-menu-root] button, [data-trade-export-menu-root] a { min-height: 44px; display: inline-flex; align-items: center; padding-inline: var(--ds-space-4); font: inherit; font-weight: var(--ds-weight-semibold); color: var(--ds-color-neutral-0); background: var(--ds-color-brand-600); border: 0; border-radius: var(--ds-radius-md); cursor: pointer; text-decoration: none; }",
  "[data-trade-export-menu-root] button:disabled { cursor: not-allowed; opacity: 0.6; }",
  "[data-trade-export-menu-root] [role='menu'] { display: grid; gap: var(--ds-space-1); margin: var(--ds-space-2) 0 0; padding: var(--ds-space-1); list-style: none; background: var(--ds-surface-muted); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-trade-export-menu-root] [role='menu'] button { width: 100%; justify-content: start; color: var(--ds-text); background: transparent; font-weight: var(--ds-weight-regular); }",
  "[data-trade-export-menu-root] p { margin: var(--ds-space-2) 0; }",
  "[data-trade-export-menu-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-trade-export-menu-root] [role='menu'] { width: max-content; min-width: 16rem; }",
  ),
].join("\n");

type ExportScope = "all" | "shown";

/** Move the menu index for a key, wrapping at both ends (WAI-ARIA menu button). Home and End jump to the ends. */
function menuIndex(current: number, key: string, count: number): number {
  if (count === 0) return -1;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowDown") return (current + 1 + count) % count;
  if (key === "ArrowUp") return (current - 1 + count) % count;
  return current;
}

/** A data URL holding the CSV, so the link downloads without a server. Pure. */
function csvHref(trades: readonly Trade[], currency: string): string {
  return `data:text/csv;charset=utf-8,${encodeURIComponent(toTradeCsv(trades, currency))}`;
}

export interface TradeExportMenuProps {
  /** Every trade in the tradebook. */
  trades?: readonly Trade[];
  /** The trades the current filter shows. Defaults to every trade. */
  shown?: readonly Trade[];
  currency?: string;
  fileName?: string;
  label?: string;
}

/**
 * TradeExportMenu: a menu button that exports all trades or the shown trades as CSV. Choosing a scope gives a
 * download link to a data URL, the CSV names its columns as the import expects, and a status line says how many
 * trades it holds. Follows the WAI-ARIA menu button pattern: opening focuses the first item, arrows and Home/End move
 * between items, and Escape or a choice returns focus to the trigger.
 */
export function TradeExportMenu({
  trades = SAMPLE_TRADES,
  shown = trades,
  currency = "USD",
  fileName = "trades.csv",
  label = "Export trades",
}: TradeExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<ExportScope | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const uid = useId();
  const menuId = `${uid}-menu`;

  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  const rowsFor = (s: ExportScope) => (s === "all" ? trades : shown);
  const items: { scope: ExportScope; text: string }[] = [
    { scope: "all", text: `All trades (${trades.length}) as CSV` },
    { scope: "shown", text: `Shown trades (${shown.length}) as CSV` },
  ];

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(s: ExportScope) {
    setScope(s);
    close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) {
      if (
        event.target === triggerRef.current &&
        (event.key === "ArrowDown" || event.key === "ArrowUp")
      ) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (!menuRef.current) return;
    const nodes = Array.from(menuRef.current.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const current = nodes.indexOf(document.activeElement as HTMLElement);
    const next = menuIndex(current, event.key, nodes.length);
    if (next !== current && next >= 0) {
      event.preventDefault();
      nodes[next]?.focus();
    }
  }

  const chosen = scope === null ? null : rowsFor(scope);
  let status = "";
  if (trades.length === 0) status = "No trades to export.";
  else if (scope !== null && chosen !== null && chosen.length === 0)
    status = `No ${scope === "all" ? "trades" : "shown trades"} to export.`;
  else if (chosen !== null)
    status = `Prepared ${chosen.length} ${chosen.length === 1 ? "trade" : "trades"} for export as CSV.`;

  return (
    <div
      data-trade-export-menu-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="trade-export-menu" label={label} aria-label={label}>
        <div onKeyDown={onKeyDown}>
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            disabled={trades.length === 0}
            onClick={() => setOpen((o) => !o)}
          >
            {label}
          </button>
          {open ? (
            <ul id={menuId} ref={menuRef} role="menu" aria-label={label}>
              {items.map((item) => (
                <li key={item.scope} role="none">
                  <button type="button" role="menuitem" onClick={() => choose(item.scope)}>
                    {item.text}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <p role="status">{status}</p>
        {chosen !== null && chosen.length > 0 ? (
          <a href={csvHref(chosen, currency)} download={fileName}>
            Download {fileName}
          </a>
        ) : null}
      </DsSurface>
    </div>
  );
}
