import { useEffect, useRef, useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export type KanbanBoard = Record<string, string[]>;

/** Moves a card from its column to the target column, returning a new board; unknown cards or columns leave it unchanged. */
export function moveCard(board: KanbanBoard, card: string, to: string): KanbanBoard {
  if (!(to in board)) return board;
  const from = Object.keys(board).find((col) => board[col]?.includes(card));
  if (from === undefined || from === to) return board;
  const next: KanbanBoard = {};
  for (const col of Object.keys(board)) next[col] = (board[col] ?? []).filter((c) => c !== card);
  next[to] = [...(next[to] ?? []), card];
  return next;
}

const CONTAINER_NAME = "kanban-boards";
const CONTAINER_CSS = [
  "[data-kanban-root] [data-kanban-board] { display: grid; gap: var(--ds-space-3); grid-template-columns: minmax(0, 1fr); }",
  "[data-kanban-board] > section { display: grid; align-content: start; gap: var(--ds-space-2); padding: var(--ds-space-3); background: var(--ds-surface-muted); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); }",
  "[data-kanban-root] ul { display: grid; gap: var(--ds-space-2); margin: 0; padding: 0; list-style: none; }",
  "[data-kanban-root] [data-card] { display: grid; gap: var(--ds-space-2); padding: var(--ds-space-2) var(--ds-space-3); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-sm); }",
  "[data-kanban-root] [data-card] button { min-height: 44px; min-width: 44px; justify-self: start; padding-inline: var(--ds-space-3); }",
  "[data-kanban-root] p { margin: 0; color: var(--ds-text-muted); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-kanban-root] [data-kanban-board] { grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }",
  ),
].join("\n");

export interface KanbanBoardsProps {
  initial?: KanbanBoard;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  onMove?: (card: string, to: string) => void;
}

/** KanbanBoards: work cards in columns; a card moves to another column on request and the move is reported (ADR-0014). */
export function KanbanBoards({
  initial = {
    Todo: ["Write spec", "Design review"],
    Doing: ["Build parser"],
    Done: ["Set up repo"],
  },
  label = "Kanban boards",
  disabled = false,
  loading = false,
  error,
  onMove,
}: KanbanBoardsProps) {
  const [board, setBoard] = useState<KanbanBoard>(initial);
  const rootRef = useRef<HTMLDivElement>(null);
  // A moved card's button leaves the DOM with its old column, so focus is returned to the card after the move.
  const focusCard = useRef<string | null>(null);

  useEffect(() => {
    if (focusCard.current === null) return;
    const card = focusCard.current;
    focusCard.current = null;
    const cards = rootRef.current?.querySelectorAll<HTMLElement>("[data-card]");
    cards?.forEach((el) => {
      if (el.getAttribute("data-card") === card) el.focus();
    });
  }, [board]);

  function move(card: string, to: string) {
    focusCard.current = card;
    setBoard((b) => moveCard(b, card, to));
    onMove?.(card, to);
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${label.toLowerCase()}…`}</p>;
  else if (Object.keys(board).length === 0)
    content = <p className="ds-surface__empty">No columns on this board.</p>;
  else
    content = (
      <div data-kanban-board="">
        {Object.keys(board).map((col) => (
          <section key={col} aria-label={col}>
            <h4>{col}</h4>
            {(board[col] ?? []).length === 0 ? (
              <p>No cards in this column.</p>
            ) : (
              <ul>
                {(board[col] ?? []).map((card) => (
                  <li key={card} data-card={card} tabIndex={-1}>
                    <div role="group" aria-label={card}>
                      <span>{card}</span>
                      {Object.keys(board)
                        .filter((other) => other !== col)
                        .map((other) => (
                          <button
                            key={other}
                            type="button"
                            disabled={disabled}
                            onClick={() => move(card, other)}
                          >
                            Move to {other}
                          </button>
                        ))}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    );

  return (
    <div
      ref={rootRef}
      data-kanban-root=""
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="kanban-boards" label={label} aria-label={label} disabled={disabled}>
        {content}
      </DsSurface>
    </div>
  );
}
