import { useState } from "react";

export type AlertSeverity = "info" | "success" | "warning" | "danger";

/** The text role of a severity: danger and warning are assertive, the rest polite. */
export function severityRole(severity: AlertSeverity): "alert" | "status" {
  return severity === "danger" || severity === "warning" ? "alert" : "status";
}

export interface InlineAlertBannersProps {
  severity?: AlertSeverity;
  message?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

/** InlineAlertBanners: a message in context with a severity; a dismissible banner hides on request and reports it (ADR-0014). */
export function InlineAlertBanners({
  severity = "info",
  message = "Your trial ends in three days.",
  dismissible = false,
  onDismiss,
}: InlineAlertBannersProps) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div role={severityRole(severity)} data-severity={severity}>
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
  );
}
