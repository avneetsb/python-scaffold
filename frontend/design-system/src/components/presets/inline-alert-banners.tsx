import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "alert";
const CONTAINER_CSS = [
  "[data-alert-root] [data-alert] { display: flex; align-items: center; gap: var(--ds-space-3); padding: var(--ds-space-3) var(--ds-space-4); background: var(--ds-surface-muted); color: var(--ds-text); border: 1px solid var(--ds-border); border-left-width: 4px; border-radius: var(--ds-radius-md); }",
  '[data-alert-root] [data-alert][data-severity="info"] { border-left-color: var(--ds-color-info-600); }',
  '[data-alert-root] [data-alert][data-severity="success"] { border-left-color: var(--ds-color-success-600); }',
  '[data-alert-root] [data-alert][data-severity="warning"] { border-left-color: var(--ds-color-warning-600); }',
  '[data-alert-root] [data-alert][data-severity="danger"] { border-left-color: var(--ds-color-danger-600); }',
  "[data-alert-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    "alert",
    "md",
    "[data-alert-root] [data-alert] { padding: var(--ds-space-4) var(--ds-space-5); }",
  ),
].join("\n");

export type AlertSeverity = "info" | "success" | "warning" | "danger";

/** The text role of a severity: danger and warning are assertive, the rest polite. */
export function severityRole(severity: AlertSeverity): "alert" | "status" {
  return severity === "danger" || severity === "warning" ? "alert" : "status";
}

/** The visible word for a severity, so the kind of message is not conveyed by colour alone. */
export function severityLabel(severity: AlertSeverity): string {
  if (severity === "danger") return "Error";
  if (severity === "warning") return "Warning";
  if (severity === "success") return "Success";
  return "Information";
}

export interface InlineAlertBannersProps {
  severity?: AlertSeverity;
  message?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

/** InlineAlertBanners: a message in context with a severity; a dismissible banner hides on request and reports it, and a blank message shows nothing (ADR-0014). */
export function InlineAlertBanners({
  severity = "info",
  message = "Your trial ends in three days.",
  dismissible = false,
  onDismiss,
}: InlineAlertBannersProps) {
  const [hidden, setHidden] = useState(false);
  if (hidden || message.trim() === "") return null;
  return (
    <div data-alert-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role={severityRole(severity)} data-alert data-severity={severity}>
        <strong>{severityLabel(severity)}:</strong>
        <span>{message}</span>
        {dismissible ? (
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => {
              setHidden(true);
              onDismiss?.();
            }}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
}
