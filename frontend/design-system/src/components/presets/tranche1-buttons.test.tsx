import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Buttons } from "./buttons";
import { FloatingActionButtons } from "./floating-action-buttons";
import { GhostButtons } from "./ghost-buttons";
import { IconButtons } from "./icon-buttons";
import { ToggleButtons } from "./toggle-buttons";
import { ToggleSwitches } from "./toggle-switches";

describe("Buttons", () => {
  it("reports how many times it has been pressed", () => {
    const onClick = vi.fn();
    render(<Buttons onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenLastCalledWith(2);
  });

  it("does not fire when disabled", () => {
    const onClick = vi.fn();
    render(<Buttons disabled onClick={onClick} />);
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("GhostButtons", () => {
  it("reports a press", () => {
    const onClick = vi.fn();
    render(<GhostButtons onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("IconButtons", () => {
  it("is named by its label, not by the icon", () => {
    render(<IconButtons label="Dismiss" icon="×" />);
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
  });
});

describe("ToggleButtons", () => {
  it("toggles pressed state and reports it", () => {
    const onChange = vi.fn();
    render(<ToggleButtons label="Bold" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole("button", { name: "Bold" }));
    expect(onChange).toHaveBeenLastCalledWith(false);
  });
});

describe("ToggleSwitches", () => {
  it("flips and reports the new state", () => {
    const onChange = vi.fn();
    render(<ToggleSwitches id="notify" onChange={onChange} />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenLastCalledWith(true);
  });
});

describe("FloatingActionButtons", () => {
  it("reports the primary action", () => {
    const onClick = vi.fn();
    render(<FloatingActionButtons label="Create" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Create" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
