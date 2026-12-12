import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "spinner";
const CONTAINER_CSS = [
  "[data-spinner-root] [data-spinner] { display: inline-flex; align-items: center; gap: var(--ds-space-2); color: var(--ds-text); }",
  "[data-spinner-root] [data-spinner-ring] { width: 20px; height: 20px; border: 3px solid var(--ds-border-strong); border-top-color: var(--ds-color-brand-600); border-radius: 50%; animation: ds-spinner-turn 0.8s linear infinite; }",
  "@keyframes ds-spinner-turn { to { transform: rotate(360deg); } }",
  "@media (prefers-reduced-motion: reduce) { [data-spinner-root] [data-spinner-ring] { animation: none; } }",
  containerRule(
    "spinner",
    "md",
    "[data-spinner-root] [data-spinner-ring] { width: 32px; height: 32px; }",
  ),
].join("\n");

export interface LoadingSpinnersProps {
  busy?: boolean;
  label?: string;
}

/** LoadingSpinners: shows that work is in progress with a visible label, announced as busy; nothing is shown when idle, and the ring stops under reduced motion (ADR-0014). */
export function LoadingSpinners({ busy = true, label = "Loading" }: LoadingSpinnersProps) {
  if (!busy) return null;
  return (
    <div data-spinner-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="status" aria-busy="true" aria-label={label} data-spinner>
        <span aria-hidden="true" data-spinner-ring />
        <span>{label}</span>
      </div>
    </div>
  );
}
