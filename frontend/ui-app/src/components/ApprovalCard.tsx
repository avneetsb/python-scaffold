/**
 * ApprovalCard: the owner approves or rejects a paused run step (scaffold-ogp.8.3.3).
 *
 * The card is presentational: `decide` performs the call (the typed workflow-service client in
 * api/client.ts), so the card stays testable without a server. A failed decision is shown inline.
 */
import { useState } from "react";

export interface ApprovalCardProps {
  runId: string;
  step: string;
  decide: (approved: boolean) => Promise<void>;
}

export function ApprovalCard({ runId, step, decide }: ApprovalCardProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(approved: boolean) {
    setPending(true);
    setError(null);
    try {
      await decide(approved);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-label="Approval required" className="rounded border p-4">
      <p>
        Step <strong>{step}</strong> in run <code>{runId}</code> is waiting for approval.
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" disabled={pending} onClick={() => submit(true)}>
          Approve
        </button>
        <button type="button" disabled={pending} onClick={() => submit(false)}>
          Reject
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-red-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
