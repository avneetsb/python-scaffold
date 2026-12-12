import { useEffect, useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "snackbar";
const CONTAINER_CSS = [
  "[data-snackbar-root] [data-snackbar] { padding: var(--ds-space-3) var(--ds-space-4); background: var(--ds-text); color: var(--ds-surface); border-radius: var(--ds-radius-md); box-shadow: var(--ds-shadow-md); }",
  containerRule(
    "snackbar",
    "md",
    "[data-snackbar-root] [data-snackbar] { max-width: 480px; margin-inline: auto; }",
  ),
].join("\n");

export interface SnackbarsProps {
  message?: string;
  timeoutMs?: number;
  onDismiss?: () => void;
}

/** Snackbars: a brief message in a polite status region that dismisses itself after its timeout; the dismissal is reported, and an empty message shows nothing (ADR-0014). */
export function Snackbars({
  message = "Message sent",
  timeoutMs = 4000,
  onDismiss,
}: SnackbarsProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss?.();
    }, timeoutMs);
    return () => clearTimeout(timer);
  }, [visible, timeoutMs, onDismiss]);

  if (!visible || message.trim() === "") return null;
  return (
    <div data-snackbar-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="status" aria-live="polite" data-snackbar>
        {message}
      </div>
    </div>
  );
}
