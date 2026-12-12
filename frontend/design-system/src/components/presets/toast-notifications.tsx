import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "toast";
const CONTAINER_CSS = [
  "[data-toast-root] [data-toast-list] { display: flex; flex-direction: column; gap: var(--ds-space-2); }",
  "[data-toast-root] [data-toast] { display: flex; align-items: center; gap: var(--ds-space-3); padding: var(--ds-space-3) var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); box-shadow: var(--ds-shadow-md); }",
  "[data-toast-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    "toast",
    "md",
    "[data-toast-root] [data-toast-list] { flex-direction: row; flex-wrap: wrap; }",
  ),
].join("\n");

export interface ToastNotificationsProps {
  messages?: ReadonlyArray<{ id: string; text: string }>;
  onDismiss?: (id: string) => void;
}

const DEFAULT_MESSAGES = [
  { id: "saved", text: "Changes saved" },
  { id: "synced", text: "Synced with the server" },
];

/** ToastNotifications: a stack of short messages in a polite status region; each can be dismissed by its own control, and the dismissal is reported (ADR-0014). */
export function ToastNotifications({
  messages = DEFAULT_MESSAGES,
  onDismiss,
}: ToastNotificationsProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const visible = messages.filter((m) => !dismissed.includes(m.id));

  function dismiss(id: string) {
    setDismissed((prev) => [...prev, id]);
    onDismiss?.(id);
  }

  return (
    <div data-toast-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div
        role="status"
        aria-live="polite"
        aria-label="Notifications"
        data-empty={visible.length === 0}
      >
        <div data-toast-list>
          {visible.map((m) => (
            <div key={m.id} data-toast={m.id}>
              <span>{m.text}</span>
              <button type="button" aria-label={`Dismiss ${m.text}`} onClick={() => dismiss(m.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
