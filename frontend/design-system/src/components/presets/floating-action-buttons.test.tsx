import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FloatingActionButtons } from "./floating-action-buttons";

describe("FloatingActionButtons (research floating-action-buttons.md)", () => {
  it("renders the FAB with its label as the accessible name", () => {
    render(<FloatingActionButtons label="Create order" />);
    expect(screen.getByRole("button", { name: /Create order/ })).toBeTruthy();
  });

  it("when the action is unavailable the FAB is not rendered at all", () => {
    const { container } = render(<FloatingActionButtons label="Create order" unavailable />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("activating the FAB calls onClick", () => {
    const onClick = vi.fn();
    render(<FloatingActionButtons label="Create order" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: /Create order/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
