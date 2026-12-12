export interface LoadingSpinnersProps {
  busy?: boolean;
  label?: string;
}

/** LoadingSpinners: shows that work is in progress; the busy state is announced, and nothing is shown when idle (ADR-0014). */
export function LoadingSpinners({ busy = true, label = "Loading" }: LoadingSpinnersProps) {
  if (!busy) return null;
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span aria-hidden="true">◌</span>
      <span className="ds-sr-only">{label}</span>
    </div>
  );
}
