import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { computePlacement, type PlacementResult } from "../kernels/placement";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "popovers";
const CONTAINER_CSS = [
  "[data-popovers-root] button { min-height: 44px; min-width: 44px; }",
  "[data-popovers-root] [data-popovers-panel] { position: fixed; z-index: 40; width: min(20rem, calc(100vw - 2 * var(--ds-space-4))); padding: var(--ds-space-3); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); box-shadow: var(--ds-shadow-lg); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-popovers-root] [data-popovers-panel] { width: 24rem; }",
  ),
].join("\n");

export interface PopoversProps {
  trigger?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * Popovers: a small non-modal panel attached to a trigger. The panel is placed by the placement kernel below the
 * trigger, flipping above when it does not fit. Escape closes it and returns focus to the trigger, and the trigger
 * toggles it (ADR-0014).
 */
export function Popovers({
  trigger = "Show details",
  children = "Popover content",
  defaultOpen = false,
  onOpenChange,
  loading = false,
  error,
  disabled = false,
}: PopoversProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [place, setPlace] = useState<PlacementResult | null>(null);
  const uid = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  function set(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
    if (!next) triggerRef.current?.focus();
  }

  useLayoutEffect(() => {
    if (!open) return;
    function update() {
      const anchor = triggerRef.current;
      const floating = panelRef.current;
      if (!anchor || !floating) return;
      const a = anchor.getBoundingClientRect();
      const f = floating.getBoundingClientRect();
      setPlace(
        computePlacement(
          { left: a.left, top: a.top, width: a.width, height: a.height },
          { width: f.width, height: f.height },
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
    }
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) set(false);
  }

  let body: ReactNode;
  if (error) body = <p role="alert">{error}</p>;
  else if (loading) body = <p role="status">Loading…</p>;
  else if (children === null || children === false || children === "")
    body = <p>Nothing to show yet.</p>;
  else body = children;

  return (
    <div
      data-popovers-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
      onKeyDown={onKeyDown}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-controls={open ? `${uid}-panel` : undefined}
        onClick={() => set(!open)}
      >
        {trigger}
      </button>
      {open ? (
        <div
          ref={panelRef}
          id={`${uid}-panel`}
          role="dialog"
          aria-label={trigger}
          data-popovers-panel
          data-side={place?.side ?? "bottom"}
          style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
        >
          {body}
        </div>
      ) : null}
    </div>
  );
}
