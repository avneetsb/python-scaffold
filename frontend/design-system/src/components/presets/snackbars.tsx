import { useEffect, useState } from "react";

export interface SnackbarsProps {
  message?: string;
  timeoutMs?: number;
  onDismiss?: () => void;
}

/** Snackbars: a brief message that dismisses itself after its timeout; the dismissal is reported (ADR-0014). */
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

  if (!visible) return null;
  return <div role="status">{message}</div>;
}
