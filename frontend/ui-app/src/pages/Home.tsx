import { useEffect, useState } from "react";

import { Button, Text } from "@scaffold/design-system";

import { api, mlApi, type HealthResponse } from "../api/client";

export function HomePage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [mlHealth, setMlHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const [h, m] = await Promise.all([api.health(), mlApi.health()]);
      setHealth(h);
      setMlHealth(m);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-4">
      <Text as="h1" size="xl" weight="semibold">
        Platform status
      </Text>
      <Text tone="muted">
        Live health from example-service and ml-service, reached through Traefik.
      </Text>
      <div>
        <Button onClick={() => void load()}>Refresh</Button>
      </div>
      {error ? <Text tone="danger">Error: {error}</Text> : null}
      <pre className="overflow-x-auto rounded border border-[var(--ds-border)] bg-[var(--ds-surface-sunken)] p-4 text-xs">
        {JSON.stringify({ example: health, ml: mlHealth }, null, 2)}
      </pre>
    </section>
  );
}
