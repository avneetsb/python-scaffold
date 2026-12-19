import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "maintenance";
const CONTAINER_CSS = [
  "[data-maintenance-root] [data-maintenance] { padding: var(--ds-space-3) var(--ds-space-4); background: var(--ds-surface-muted); color: var(--ds-text); border: 1px solid var(--ds-border); border-left: 4px solid var(--ds-color-warning-600); border-radius: var(--ds-radius-md); }",
  containerRule(
    "maintenance",
    "md",
    "[data-maintenance-root] [data-maintenance] { padding: var(--ds-space-4) var(--ds-space-5); }",
  ),
].join("\n");

/** A maintenance window is active from its start up to, not including, its end. */
export function isInMaintenanceWindow(now: number, start: number, end: number): boolean {
  return Number.isFinite(now) && now >= start && now < end;
}

export interface MaintenanceBannersProps {
  now?: number;
  start?: number;
  end?: number;
}

/** MaintenanceBanners: warns of a planned outage in an assertive alert; it appears only inside the announced window and shows nothing outside it (ADR-0014). */
export function MaintenanceBanners({ now = 0, start = 0, end = 0 }: MaintenanceBannersProps) {
  if (!isInMaintenanceWindow(now, start, end)) return null;
  return (
    <div
      data-maintenance-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div role="alert" data-maintenance data-window-end={end}>
        Scheduled maintenance is in progress.
      </div>
    </div>
  );
}
