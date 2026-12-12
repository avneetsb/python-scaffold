/** ApprovalCard: owner approves or rejects a paused run step (scaffold-ogp.8.3.3). */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ApprovalCard } from "./ApprovalCard";

describe("ApprovalCard", () => {
  it("names the paused step and the run it belongs to", () => {
    render(<ApprovalCard runId="r-1" step="publish" decide={vi.fn()} />);
    expect(screen.getByText(/publish/)).toBeInTheDocument();
    expect(screen.getByText(/r-1/)).toBeInTheDocument();
  });

  it("approves with approved=true", async () => {
    const decide = vi.fn().mockResolvedValue(undefined);
    render(<ApprovalCard runId="r-1" step="publish" decide={decide} />);
    fireEvent.click(screen.getByRole("button", { name: /approve/i }));
    await waitFor(() => expect(decide).toHaveBeenCalledWith(true));
  });

  it("rejects with approved=false", async () => {
    const decide = vi.fn().mockResolvedValue(undefined);
    render(<ApprovalCard runId="r-1" step="publish" decide={decide} />);
    fireEvent.click(screen.getByRole("button", { name: /reject/i }));
    await waitFor(() => expect(decide).toHaveBeenCalledWith(false));
  });

  it("shows the error when the decision fails", async () => {
    const decide = vi.fn().mockRejectedValue(new Error("409 Conflict"));
    render(<ApprovalCard runId="r-1" step="publish" decide={decide} />);
    fireEvent.click(screen.getByRole("button", { name: /approve/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/409 Conflict/);
  });
});
