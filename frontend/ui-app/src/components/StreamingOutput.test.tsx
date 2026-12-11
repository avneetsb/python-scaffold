/** StreamingOutput: append-only token buffer, auto-scroll, copy button (scaffold-ogp.8.3.4). */
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { RunEvent } from "../api/useRunStream";
import { StreamingOutput, tokenBuffer } from "./StreamingOutput";

function token(id: number, step: string, text: string): RunEvent {
  return {
    id: String(id),
    type: "token",
    data: { type: "token", seq: id, payload: { step, text } },
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("StreamingOutput", () => {
  it("builds the buffer by appending token text in order", () => {
    const events = [token(1, "s", "Hel"), token(2, "s", "lo"), token(3, "s", "!")];
    expect(tokenBuffer(events, "s")).toBe("Hello!");
  });

  it("ignores tokens from other steps and non-token events", () => {
    const events: RunEvent[] = [
      token(1, "a", "x"),
      token(2, "b", "y"),
      { id: "3", type: "step.started", data: { type: "step.started", payload: { step: "a" } } },
    ];
    expect(tokenBuffer(events, "a")).toBe("x");
  });

  it("renders the buffer as text", () => {
    render(<StreamingOutput events={[token(1, "s", "streamed text")]} step="s" />);
    expect(screen.getByTestId("streaming-text")).toHaveTextContent("streamed text");
  });

  it("copies the full buffer with the copy button", () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<StreamingOutput events={[token(1, "s", "abc"), token(2, "s", "def")]} step="s" />);
    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    expect(writeText).toHaveBeenCalledWith("abcdef");
  });
});
