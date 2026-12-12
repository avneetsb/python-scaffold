import { useState } from "react";

export interface ToastNotificationsProps {
  messages?: ReadonlyArray<{ id: string; text: string }>;
  onDismiss?: (id: string) => void;
}

const DEFAULT_MESSAGES = [
  { id: "saved", text: "Changes saved" },
  { id: "synced", text: "Synced with the server" },
];

/** ToastNotifications: a stack of short messages; each can be dismissed by its own control (ADR-0014). */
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
    <div role="status" aria-live="polite">
      {visible.map((m) => (
        <div key={m.id} data-toast={m.id}>
          <span>{m.text}</span>
          <button type="button" aria-label={`Dismiss ${m.text}`} onClick={() => dismiss(m.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
