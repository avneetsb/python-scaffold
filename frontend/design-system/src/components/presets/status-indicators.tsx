import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "status-indicators";
const CONTAINER_CSS = [
  "[data-status-root] [role=status] { display: inline-flex; align-items: center; gap: var(--ds-space-1); color: var(--ds-text); font-size: var(--ds-text-xs); }",
  "[data-status-root] [role=status][data-tone=info] [data-dot] { color: var(--ds-color-info-600); }",
  "[data-status-root] [role=status][data-tone=success] [data-dot] { color: var(--ds-color-success-600); }",
  "[data-status-root] [role=status][data-tone=danger] [data-dot] { color: var(--ds-color-danger-600); }",
  "[data-status-root] [role=status][data-tone=neutral] [data-dot] { color: var(--ds-text-muted); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-status-root] [role=status] { font-size: var(--ds-text-sm); gap: var(--ds-space-2); }",
  ),
].join("\n");

export type StatusKind = "running" | "passed" | "failed" | "pending";

/** The label and tone for a status: each kind has exactly one, and an unknown kind falls back to pending. */
export function statusDescriptor(kind: string): {
  label: string;
  tone: "info" | "success" | "danger" | "neutral";
} {
  switch (kind) {
    case "running":
      return { label: "Running", tone: "info" };
    case "passed":
      return { label: "Passed", tone: "success" };
    case "failed":
      return { label: "Failed", tone: "danger" };
    default:
      return { label: "Pending", tone: "neutral" };
  }
}

export interface StatusIndicatorsProps {
  status?: StatusKind | null;
}

/** StatusIndicators: a dot and a word for the state of a job, so colour is never the only signal (ADR-0014). A null status says so instead of guessing. */
export function StatusIndicators({ status = "pending" }: StatusIndicatorsProps) {
  const { label, tone } =
    status === null ? { label: "No status reported", tone: "neutral" } : statusDescriptor(status);
  return (
    <div data-status-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <span role="status" data-tone={tone}>
        <span aria-hidden="true" data-dot>
          ●
        </span>{" "}
        {label}
      </span>
    </div>
  );
}
