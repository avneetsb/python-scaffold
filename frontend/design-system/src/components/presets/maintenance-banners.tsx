/** A maintenance window is active from its start up to, not including, its end. */
export function isInMaintenanceWindow(now: number, start: number, end: number): boolean {
  return Number.isFinite(now) && now >= start && now < end;
}

export interface MaintenanceBannersProps {
  now?: number;
  start?: number;
  end?: number;
}

/** MaintenanceBanners: warns of a planned outage; it appears only inside the announced window (ADR-0014). */
export function MaintenanceBanners({ now = 0, start = 0, end = 0 }: MaintenanceBannersProps) {
  if (!isInMaintenanceWindow(now, start, end)) return null;
  return (
    <div role="alert" data-window-end={end}>
      Scheduled maintenance is in progress.
    </div>
  );
}
