import { useState } from "react";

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

export interface KanbanBoardsProps {
  initial?: KanbanBoard;
  onMove?: (card: string, to: string) => void;
}

/** KanbanBoards: work cards in columns; a card moves to another column on request and the move is reported (ADR-0014). */
export function KanbanBoards({
  initial = {
    Todo: ["Write spec", "Design review"],
    Doing: ["Build parser"],
    Done: ["Set up repo"],
  },
  onMove,
}: KanbanBoardsProps) {
  const [board, setBoard] = useState<KanbanBoard>(initial);

  function move(card: string, to: string) {
    setBoard((b) => moveCard(b, card, to));
    onMove?.(card, to);
  }

  return (
    <div className="ds-flex ds-gap-4">
      {Object.keys(board).map((col) => (
        <section key={col} aria-label={col}>
          <h3>{col}</h3>
          <ul>
            {(board[col] ?? []).map((card) => (
              <li key={card}>
                <span>{card}</span>
                {Object.keys(board)
                  .filter((other) => other !== col)
                  .map((other) => (
                    <button key={other} type="button" onClick={() => move(card, other)}>
                      Move to {other}
                    </button>
                  ))}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
