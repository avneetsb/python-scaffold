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

const CONTAINER_NAME = "richtooltips";
const CONTAINER_CSS = [
  "[data-rich-tooltips-root] [data-rich-tooltips-trigger]:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-rich-tooltips-root] [data-rich-tooltips-trigger] { display: inline-block; min-height: 44px; min-width: 44px; }",
  "[data-rich-tooltips-root] [data-rich-tooltips-tip] { position: fixed; z-index: 60; display: flex; flex-direction: column; gap: var(--ds-space-1); width: min(16rem, calc(100vw - 2 * var(--ds-space-2))); padding: var(--ds-space-3); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); box-shadow: var(--ds-shadow-md); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-rich-tooltips-root] [data-rich-tooltips-tip] { width: 22rem; }",
  ),
].join("\n");

export interface RichTooltipsProps {
  title?: string;
  body?: string;
  children?: ReactNode;
  loading?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * RichTooltips: a hint with a title and a longer body. It opens on focus or hover, Escape dismisses it, and the
 * pointer can move onto it without it closing (the catalog contract; WAI-ARIA tooltip pattern). The tooltip holds only text, so
 * it takes no focus. Empty title and body show nothing, and a disabled trigger is not focusable.
 */
export function RichTooltips({
  title = "Retention",
  body = "How long records are kept before archiving.",
  children = "About retention",
  loading = false,
  error,
  disabled = false,
}: RichTooltipsProps) {
  const [visible, setVisible] = useState(false);
  const [place, setPlace] = useState<PlacementResult | null>(null);
  const uid = useId();
  const tipId = `${uid}-tip`;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  const hasText = title.trim() !== "" || body.trim() !== "";
  const showing = visible && !disabled && (hasText || Boolean(error) || loading);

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

  let content: ReactNode;
  if (error) content = <span>{error}</span>;
  else if (loading) content = <span>Loading…</span>;
  else
    content = (
      <>
        <strong>{title}</strong>
        <span>{body}</span>
      </>
    );

  return (
    <span
      data-rich-tooltips-root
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
        data-rich-tooltips-trigger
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
          data-rich-tooltips-tip
          style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
        >
          {content}
        </span>
      ) : null}
    </span>
  );
}
