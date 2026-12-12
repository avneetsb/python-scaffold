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
  status?: StatusKind;
}

/** StatusIndicators: a dot and a word for the state of a job, so colour is never the only signal (ADR-0014). */
export function StatusIndicators({ status = "pending" }: StatusIndicatorsProps) {
  const { label, tone } = statusDescriptor(status);
  return (
    <span role="status" data-tone={tone}>
      <span aria-hidden="true">●</span> {label}
    </span>
  );
}
