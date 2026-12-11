/** RunTimeline: steps, status, duration and tokens render clearly (scaffold-ogp.8.3.2). */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { RunEvent } from "../api/useRunStream";
import { RunTimeline } from "./RunTimeline";

function ev(id: number, type: string, payload: Record<string, unknown> = {}): RunEvent {
  return { id: String(id), type, data: { type, seq: id, payload } };
}

describe("RunTimeline", () => {
  it("shows an empty state before any event arrives", () => {
    render(<RunTimeline events={[]} />);
    expect(screen.getByText(/no events yet/i)).toBeInTheDocument();
  });

  it("renders each step with its status", () => {
    const events = [
      ev(1, "run.created", { workflow: "wf" }),
      ev(2, "step.started", { step: "fetch" }),
      ev(3, "step.succeeded", { step: "fetch" }),
      ev(4, "step.started", { step: "summarize" }),
    ];
    render(<RunTimeline events={events} />);
    expect(screen.getByText("fetch")).toBeInTheDocument();
    expect(screen.getByText("summarize")).toBeInTheDocument();
    expect(screen.getByTestId("step-fetch")).toHaveAttribute("data-status", "succeeded");
    expect(screen.getByTestId("step-summarize")).toHaveAttribute("data-status", "running");
  });

  it("counts tokens per step", () => {
    const events = [
      ev(1, "step.started", { step: "summarize" }),
      ev(2, "token", { step: "summarize", text: "a" }),
      ev(3, "token", { step: "summarize", text: "b" }),
      ev(4, "token", { step: "summarize", text: "c" }),
    ];
    render(<RunTimeline events={events} />);
    expect(screen.getByTestId("step-summarize")).toHaveTextContent("3 tokens");
  });

  it("shows the terminal run status", () => {
    const events = [ev(1, "run.created", { workflow: "wf" }), ev(2, "run.succeeded")];
    render(<RunTimeline events={events} />);
    expect(screen.getByTestId("run-status")).toHaveTextContent("succeeded");
  });

  it("reports duration as unavailable when the events carry no timestamps", () => {
    const events = [
      ev(1, "step.started", { step: "fetch" }),
      ev(2, "step.succeeded", { step: "fetch" }),
    ];
    render(<RunTimeline events={events} />);
    expect(screen.getByTestId("step-fetch")).toHaveTextContent("duration n/a");
  });
});
