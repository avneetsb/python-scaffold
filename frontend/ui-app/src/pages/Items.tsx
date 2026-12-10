import { useEffect, useState } from "react";

import { Button, Input, Text } from "@scaffold/design-system";

import { api, type Item } from "../api/client";

export function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setItems(await api.listItems());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function create() {
    if (!name.trim()) {
      return;
    }
    setBusy(true);
    try {
      await api.createItem({ name: name.trim() });
      setName("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    try {
      await api.deleteItem(id);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <section className="space-y-4">
      <Text as="h1" size="xl" weight="semibold">
        Items
      </Text>
      <div className="flex items-end gap-2">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <Button onClick={() => void create()} disabled={busy || !name.trim()}>
          Add
        </Button>
      </div>
      {error ? <Text tone="danger">{error}</Text> : null}
      <ul className="space-y-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between rounded border border-[var(--ds-border)] bg-[var(--ds-surface)] p-3"
          >
            <Text>{item.name}</Text>
            <Button variant="danger" size="sm" onClick={() => void remove(item.id)}>
              Delete
            </Button>
          </li>
        ))}
      </ul>
      {items.length === 0 ? <Text tone="muted">No items yet.</Text> : null}
    </section>
  );
}
