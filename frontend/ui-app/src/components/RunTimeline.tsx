/**
 * Run timeline: steps, status, tokens and duration (scaffold-ogp.8.3.2).
 *
 * Event names follow the run event schema (libs/scaffold-agent/src/scaffold_agent/events.py). The
 * schema carries no timestamps or token usage, so duration renders as "n/a" and tokens are counted
 * as token events per step.
 */
import type { RunEvent } from "../api/useRunStream";

type StepStatus = "running" | "succeeded";

interface StepView {
  name: string;
  status: StepStatus;
  tokens: number;
}

interface EventBody {
  type: string;
  payload: Record<string, unknown>;
}

function readBody(event: RunEvent): EventBody {
  const data = event.data as { type?: unknown; payload?: unknown } | null;
  const type = typeof data?.type === "string" ? data.type : event.type;
  const payload =
    data && typeof data.payload === "object" && data.payload !== null
      ? (data.payload as Record<string, unknown>)
      : {};
  return { type, payload };
}

export function RunTimeline({ events }: { events: RunEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-gray-500">No events yet.</p>;
  }

  const steps = new Map<string, StepView>();
  let runStatus = "running";

  for (const event of events) {
    const { type, payload } = readBody(event);
    if (type === "run.succeeded" || type === "run.failed" || type === "run.cancelled") {
      runStatus = type.slice("run.".length);
      continue;
    }
    const step = typeof payload.step === "string" ? payload.step : undefined;
    if (step === undefined) continue;
    const view = steps.get(step) ?? { name: step, status: "running", tokens: 0 };
    if (type === "step.started") view.status = "running";
    if (type === "step.succeeded") view.status = "succeeded";
    if (type === "token") view.tokens += 1;
    steps.set(step, view);
  }

  return (
    <section aria-label="Run timeline" className="space-y-3">
      <p data-testid="run-status" className="text-sm font-medium">
        Run {runStatus}
      </p>
      <ol className="space-y-2">
        {[...steps.values()].map((step) => (
          <li
            key={step.name}
            data-testid={`step-${step.name}`}
            data-status={step.status}
            className="flex items-center justify-between rounded border border-gray-200 px-3 py-2"
          >
            <span className="font-mono text-sm">{step.name}</span>
            <span className="text-xs text-gray-600">
              {step.status} · {step.tokens} tokens · duration n/a
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
