/** RunsPage: start a run and watch it live (scaffold-ogp.8.3.5). */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RunsPage, type RunsApi } from "./Runs";

class NoopEventSource {
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  constructor(public url: string) {}
  addEventListener(): void {}
  removeEventListener(): void {}
  close(): void {}
}

beforeEach(() => {
  vi.stubGlobal("EventSource", NoopEventSource);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function fakeApi(overrides: Partial<RunsApi> = {}): RunsApi {
  return {
    startRun: vi.fn().mockResolvedValue({ run_id: "r-1", workflow: "release", status: "running" }),
    decide: vi.fn().mockResolvedValue(undefined),
    listRuns: vi.fn().mockResolvedValue([]),
    streamUrl: (id: string) => `/stream/${id}`,
    ...overrides,
  };
}

describe("RunsPage", () => {
  it("shows an empty state before a run is started", () => {
    render(<RunsPage api={fakeApi()} />);
    expect(screen.getByText(/no run yet/i)).toBeInTheDocument();
  });

  it("starts a run for the chosen workflow and reports it", async () => {
    const api = fakeApi();
    render(<RunsPage api={api} />);
    fireEvent.change(screen.getByLabelText(/workflow/i), { target: { value: "release" } });
    fireEvent.change(screen.getByLabelText(/run id/i), { target: { value: "r-1" } });
    fireEvent.click(screen.getByRole("button", { name: /start run/i }));
    await waitFor(() => expect(api.startRun).toHaveBeenCalledWith("r-1", "release"));
    expect(await screen.findByText(/r-1/)).toBeInTheDocument();
  });

  it("shows a loading state while the start request is in flight", async () => {
    let resolve: (v: unknown) => void = () => undefined;
    const api = fakeApi({
      startRun: vi.fn().mockReturnValue(new Promise((r) => (resolve = r))),
    });
    render(<RunsPage api={api} />);
    fireEvent.change(screen.getByLabelText(/workflow/i), { target: { value: "release" } });
    fireEvent.change(screen.getByLabelText(/run id/i), { target: { value: "r-1" } });
    fireEvent.click(screen.getByRole("button", { name: /start run/i }));
    expect(await screen.findByText(/starting/i)).toBeInTheDocument();
    resolve({ run_id: "r-1", workflow: "release", status: "running" });
  });

  it("surfaces a failed start in an error boundary-style alert", async () => {
    const api = fakeApi({ startRun: vi.fn().mockRejectedValue(new Error("422 Unprocessable")) });
    render(<RunsPage api={api} />);
    fireEvent.change(screen.getByLabelText(/workflow/i), { target: { value: "x" } });
    fireEvent.change(screen.getByLabelText(/run id/i), { target: { value: "r-2" } });
    fireEvent.click(screen.getByRole("button", { name: /start run/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/422 Unprocessable/);
  });

  it("lists prior runs as history", async () => {
    const api = fakeApi({
      listRuns: vi.fn().mockResolvedValue([
        { run_id: "old-1", workflow: "release", status: "succeeded" },
        { run_id: "old-2", workflow: "summarize", status: "failed" },
      ]),
    });
    render(<RunsPage api={api} />);
    expect(await screen.findByTestId("history-old-1")).toHaveTextContent(/succeeded/);
    expect(screen.getByTestId("history-old-2")).toHaveTextContent(/failed/);
  });
});

describe("RunsPage input", () => {
  it("passes a typed URL to the run as its input", async () => {
    const api = fakeApi();
    render(<RunsPage api={api} />);
    fireEvent.change(screen.getByLabelText(/workflow/i), {
      target: { value: "research-and-summarize" },
    });
    fireEvent.change(screen.getByLabelText(/run id/i), { target: { value: "r-url" } });
    fireEvent.change(screen.getByLabelText(/url/i), { target: { value: "https://example.com/a" } });
    fireEvent.click(screen.getByRole("button", { name: /start run/i }));
    await waitFor(() =>
      expect(api.startRun).toHaveBeenCalledWith("r-url", "research-and-summarize", {
        url: "https://example.com/a",
      }),
    );
  });
});
