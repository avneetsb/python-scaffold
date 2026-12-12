import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GhostButtons } from "./ghost-buttons";

describe("GhostButtons (research ghost-buttons.md)", () => {
  it("keeps the label on one line and the target at least 44 CSS pixels high", () => {
    render(<GhostButtons label="View details" />);
    const btn = screen.getByRole("button", { name: "View details" }) as HTMLElement;
    expect(btn.style.whiteSpace).toBe("nowrap");
    expect(btn.style.minHeight).toBe("44px");
  });

  it("reports a press and does nothing when disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<GhostButtons label="View details" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "View details" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<GhostButtons label="View details" disabled onClick={onClick} />);
    expect(
      (screen.getByRole("button", { name: "View details" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});
