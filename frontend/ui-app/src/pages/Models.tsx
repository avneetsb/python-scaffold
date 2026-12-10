import { useState } from "react";

import { Button, Input, Text } from "@scaffold/design-system";

import { mlApi } from "../api/client";

export function ModelsPage() {
  const [x, setX] = useState("2");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function train() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await mlApi.train({ n_samples: 120, epochs: 200 });
      setResult(
        `Trained run ${res.run_id} → model version ${res.version} (loss ${res.final_loss.toFixed(4)})`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  async function predict() {
    setBusy(true);
    setError(null);
    try {
      const res = await mlApi.predict(Number(x));
      setResult(`predict(x=${res.x}) = ${res.y_pred.toFixed(4)} (model v${res.model_version})`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4">
      <Text as="h1" size="xl" weight="semibold">
        ML playground
      </Text>
      <Text tone="muted">
        Train and predict against ml-service (MLflow-backed skeleton model).
      </Text>
      <div className="flex gap-2">
        <Button onClick={() => void train()} disabled={busy}>
          Train model
        </Button>
      </div>
      <div className="flex items-end gap-2">
        <Input label="x" value={x} onChange={(e) => setX(e.target.value)} />
        <Button onClick={() => void predict()} disabled={busy}>
          Predict
        </Button>
      </div>
      {result ? <Text>{result}</Text> : null}
      {error ? <Text tone="danger">{error}</Text> : null}
    </section>
  );
}
