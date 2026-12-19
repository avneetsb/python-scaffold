import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FeedStatusIndicator, sequenceReport } from "./feed-status-indicator";

// FeedStatusIndicator (research fin-feed, CQG recovery, RTWebSocket backoff): sequence numbers are replayed through the
// feed contract, a gap names its missing range, a duplicate is counted, and the state is written in words.

describe("sequenceReport (feed contract replay)", () => {
  it("counts the duplicate, records the gap 4 to 4 and keeps the last accepted sequence", () => {
    expect(sequenceReport([1, 2, 3, 5, 5, 6])).toEqual({
      last: 6,
      duplicates: 1,
      gaps: [{ missingFrom: 4, missingTo: 4 }],
    });
  });

  it("a jump from 1 to 4 is missing 2 and 3", () => {
    expect(sequenceReport([1, 4]).gaps).toEqual([{ missingFrom: 2, missingTo: 3 }]);
  });

  it("no messages yet means no last sequence", () => {
    expect(sequenceReport([])).toEqual({ last: null, duplicates: 0, gaps: [] });
  });

  it("rejects a sequence number that is not a positive integer", () => {
    expect(() => sequenceReport([0])).toThrow();
  });
});

describe("FeedStatusIndicator input dependence", () => {
  it("writes the connection state in words", () => {
    const { rerender } = render(<FeedStatusIndicator connection="connected" />);
    expect(screen.getByRole("status").textContent).toBe("Live");
    rerender(<FeedStatusIndicator connection="disconnected" />);
    expect(screen.getByRole("status").textContent).toBe("Disconnected");
  });

  it("names the last sequence, the ignored duplicate and the gap that needs a snapshot", () => {
    render(<FeedStatusIndicator seqs={[1, 2, 3, 5, 5, 6]} />);
    expect(screen.getByText("Last sequence 6")).toBeTruthy();
    expect(screen.getByText("1 duplicate message ignored")).toBeTruthy();
    expect(screen.getByText("Gap: sequence 4 missing; recover with a snapshot")).toBeTruthy();
  });

  it("names a multi-message gap by its range", () => {
    render(<FeedStatusIndicator seqs={[1, 4]} />);
    expect(screen.getByText("Gap: sequences 2 to 3 missing; recover with a snapshot")).toBeTruthy();
  });

  it("shows the reconnect delay for attempt 2 (0-based): 500 times 2 to the power 2, 2000 ms", () => {
    render(<FeedStatusIndicator connection="reconnecting" reconnectAttempt={2} />);
    expect(screen.getByRole("status").textContent).toBe("Reconnecting");
    expect(screen.getByText("Next retry in 2000 ms (attempt 3)")).toBeTruthy();
  });

  it("the reconnect delay is capped at 30 seconds", () => {
    render(<FeedStatusIndicator connection="reconnecting" reconnectAttempt={20} />);
    expect(screen.getByText("Next retry in 30000 ms (attempt 21)")).toBeTruthy();
  });

  it("shows no delay and no sequence line before any message", () => {
    const { container } = render(<FeedStatusIndicator />);
    expect(container.querySelector("ul")).toBeNull();
  });
});

describe("FeedStatusIndicator frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<FeedStatusIndicator />);
    const root = container.querySelector("[data-feed-status-indicator-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("feed-status-indicator");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container feed-status-indicator (min-width: 640px)",
    );
  });
});
