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

const CONTAINER_NAME = "tooltips";
const CONTAINER_CSS = [
  "[data-tooltips-root] [data-tooltips-trigger]:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-tooltips-root] [data-tooltips-trigger] { display: inline-block; min-height: 44px; min-width: 44px; }",
  "[data-tooltips-root] [data-tooltips-tip] { position: fixed; z-index: 60; max-width: min(18rem, calc(100vw - 2 * var(--ds-space-2))); padding: var(--ds-space-1) var(--ds-space-2); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-sm); box-shadow: var(--ds-shadow-md); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-tooltips-root] [data-tooltips-tip] { max-width: 24rem; }",
  ),
].join("\n");

export interface TooltipsProps {
  text?: string;
  children?: ReactNode;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * Tooltips: a short hint shown while the trigger is hovered or focused, and hidden when it is left (ADR-0014).
 * Escape dismisses it (WAI-ARIA tooltip pattern). The tooltip is a child of the hover area, so the pointer can move
 * onto it without it closing (WCAG 1.4.13 hoverable). Empty text shows no tooltip, and a disabled trigger is not
 * focusable. The trigger is described by the tooltip only while it is shown.
 */
export function Tooltips({
  text = "More information",
  children = "Hover or focus me",
  loading = false,
  error,
  disabled = false,
}: TooltipsProps) {
  const [visible, setVisible] = useState(false);
  const [place, setPlace] = useState<PlacementResult | null>(null);
  const uid = useId();
  const tipId = `${uid}-tip`;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  const message = error ?? (loading ? "Loading…" : text);
  const showing = visible && !disabled && message.trim() !== "";

  useLayoutEffect(() => {
    if (!showing) return;
    function update() {
      const anchor = triggerRef.current;
      const floating = tipRef.current;
      if (!anchor || !floating) return;
      const a = anchor.getBoundingClientRect();
      const f = floating.getBoundingClientRect();
      setPlace(
        computePlacement(
          { left: a.left, top: a.top, width: a.width, height: a.height },
          { width: f.width, height: f.height },
          { width: window.innerWidth, height: window.innerHeight },
          "top",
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
  }, [showing]);

  function onKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key === "Escape") setVisible(false);
  }

  return (
    <span
      data-tooltips-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        display: "inline-block",
      }}
      onMouseEnter={() => setVisible(!disabled)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(!disabled)}
      onBlur={() => setVisible(false)}
      onKeyDown={onKeyDown}
    >
      <style>{CONTAINER_CSS}</style>
      <span
        ref={triggerRef}
        data-tooltips-trigger
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-describedby={showing ? tipId : undefined}
      >
        {children}
      </span>
      {showing ? (
        <span
          ref={tipRef}
          id={tipId}
          role="tooltip"
          data-tooltips-tip
          data-state={error ? "error" : loading ? "loading" : "ready"}
          style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
        >
          {message}
        </span>
      ) : null}
    </span>
  );
}
