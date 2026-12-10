import { useState } from "react";

import { Button, Input, Text } from "@scaffold/design-system";

import { api } from "../api/client";

export function EventsPage() {
  const [type, setType] = useState("demo");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const res = await api.ingestEvent({
        type,
        payload: { at: new Date().toISOString() },
      });
      setMessage(`Accepted — JetStream sequence ${res.sequence}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4">
      <Text as="h1" size="xl" weight="semibold">
        Event ingestion
      </Text>
      <Text tone="muted">Publishes to NATS JetStream via example-service.</Text>
      <div className="flex items-end gap-2">
        <Input label="Type" value={type} onChange={(e) => setType(e.target.value)} />
        <Button onClick={() => void send()} disabled={busy || !type.trim()}>
          Send event
        </Button>
      </div>
      {message ? <Text>{message}</Text> : null}
      {error ? <Text tone="danger">{error}</Text> : null}
    </section>
  );
}
