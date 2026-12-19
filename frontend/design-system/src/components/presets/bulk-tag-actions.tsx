import { useState, type FormEvent, type ReactNode } from "react";
import {
  SAMPLE_TRADES,
  applyBulkTags,
  normalizeTag,
  type BulkTagAction,
  type Trade,
} from "../../finance/tradebook";
import { FormField } from "../kernels/form-field";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "bulk-tag-actions";
const CONTAINER_CSS = [
  "[data-bulk-tag-actions-root] form { display: grid; gap: var(--ds-space-3); }",
  "[data-bulk-tag-actions-root] input { box-sizing: border-box; min-width: 0; width: 100%; min-height: 44px; padding-inline: var(--ds-space-2); font: inherit; color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-bulk-tag-actions-root] button { min-height: 44px; padding-inline: var(--ds-space-4); font: inherit; font-weight: var(--ds-weight-semibold); color: var(--ds-color-neutral-0); background: var(--ds-color-brand-600); border: 0; border-radius: var(--ds-radius-md); cursor: pointer; }",
  "[data-bulk-tag-actions-root] button:disabled { cursor: not-allowed; opacity: 0.6; }",
  "[data-bulk-tag-actions-root] [role='group'] { display: flex; flex-wrap: wrap; gap: var(--ds-space-2); }",
  "[data-bulk-tag-actions-root] ul { margin: 0; padding: 0; list-style: none; }",
  "[data-bulk-tag-actions-root] li { min-height: 44px; display: flex; align-items: center; gap: var(--ds-space-2); }",
  "[data-bulk-tag-actions-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-bulk-tag-actions-root] form { grid-template-columns: minmax(0, 1fr) auto; align-items: end; column-gap: var(--ds-space-3); }",
  ),
].join("\n");

export interface BulkTagActionsProps {
  /** Every trade in the tradebook; the tags are applied to the selected ones only. */
  trades?: readonly Trade[];
  /** The selection, from the blotter. Ids not in `trades` are ignored. */
  selectedIds?: readonly string[];
  label?: string;
  /** Called with the updated trades after each tag change that changes at least one trade. */
  onChange?: (trades: Trade[]) => void;
}

const plural = (n: number) => (n === 1 ? "trade" : "trades");

/**
 * BulkTagActions: add or remove one tag on the selected trades. The status says how many trades changed, so a tag
 * already on every selected trade is reported, not silently repeated. With no selection or an empty tag the actions
 * are disabled. The tag is normalized (trimmed, lowercase) before it is applied.
 */
export function BulkTagActions({
  trades: initialTrades = SAMPLE_TRADES,
  selectedIds = ["T-1001", "T-1002"],
  label = "Bulk tag actions",
  onChange,
}: BulkTagActionsProps) {
  const [trades, setTrades] = useState<readonly Trade[]>(initialTrades);
  const [tagText, setTagText] = useState("");
  const [status, setStatus] = useState("");
  const selected = trades.filter((t) => selectedIds.includes(t.id));
  const tag = normalizeTag(tagText);
  const disabled = selected.length === 0 || tag === null;

  function apply(action: BulkTagAction) {
    if (tag === null) return;
    const result = applyBulkTags(trades, new Set(selected.map((t) => t.id)), tagText, action);
    if (result.changed > 0) {
      setTrades(result.trades);
      onChange?.(result.trades);
    }
    if (result.changed === 0) setStatus("No selected trade changed.");
    else
      setStatus(
        action === "add"
          ? `Added "${tag}" to ${result.changed} of ${selected.length} selected ${plural(selected.length)}.`
          : `Removed "${tag}" from ${result.changed} of ${selected.length} selected ${plural(selected.length)}.`,
      );
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    apply("add");
  }

  let content: ReactNode;
  if (selected.length === 0) content = <p className="ds-surface__empty">No trades selected.</p>;
  else
    content = (
      <ul aria-label="Selected trades">
        {selected.map((t) => (
          <li key={t.id}>
            <span>
              {t.id} {t.symbol}
            </span>
            <span>{t.tags.length === 0 ? "No tags" : t.tags.join(", ")}</span>
          </li>
        ))}
      </ul>
    );

  return (
    <div
      data-bulk-tag-actions-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="bulk-tag-actions" label={label} aria-label={label}>
        <p>
          {selected.length} {plural(selected.length)} selected.
        </p>
        {content}
        <form onSubmit={submit} noValidate>
          <FormField label="Tag" description="Applied to every selected trade.">
            <input type="text" value={tagText} onChange={(e) => setTagText(e.target.value)} />
          </FormField>
          <div role="group" aria-label="Tag actions">
            <button type="submit" disabled={disabled}>
              Add tag
            </button>
            <button type="button" disabled={disabled} onClick={() => apply("remove")}>
              Remove tag
            </button>
          </div>
        </form>
        <p role="status">{status}</p>
      </DsSurface>
    </div>
  );
}
