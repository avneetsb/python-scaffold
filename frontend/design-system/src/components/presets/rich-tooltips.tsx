import { useState, type KeyboardEvent } from "react";

export interface RichTooltipsProps {
  title?: string;
  body?: string;
  children?: React.ReactNode;
}

/** RichTooltips: a hint with a title and a longer body; it opens on focus or hover and Escape dismisses it (ADR-0014). */
export function RichTooltips({
  title = "Retention",
  body = "How long records are kept before archiving.",
  children = "About retention",
}: RichTooltipsProps) {
  const [open, setOpen] = useState(false);

  function onKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <span
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={onKeyDown}
    >
      <span tabIndex={0}>{children}</span>
      {open ? (
        <span role="tooltip">
          <strong>{title}</strong>
          <span>{body}</span>
        </span>
      ) : null}
    </span>
  );
}
