import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Buttons } from "./buttons";

describe("Buttons states (research buttons.md)", () => {
  it("loading sets aria-busy, shows an ellipsis, and does not fire on click", () => {
    const onClick = vi.fn();
    render(<Buttons label="Save" state="loading" onClick={onClick} />);
    const btn = screen.getByRole("button", { name: "Save…" });
    expect(btn.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("error shows the error text as an alert and marks the button invalid", () => {
    render(<Buttons label="Save" state="error" errorText="Could not save." />);
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Could not save.");
  });

  it("the legacy disabled prop disables the button", () => {
    render(<Buttons label="Save" disabled />);
    expect((screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("the pointer target is at least 44 by 44 CSS pixels (WCAG 2.5.5)", () => {
    render(<Buttons label="Save" />);
    const style = (screen.getByRole("button", { name: "Save" }) as HTMLElement).style;
    expect(style.minWidth).toBe("44px");
    expect(style.minHeight).toBe("44px");
  });

  it("a default press reports the running count", () => {
    const onClick = vi.fn();
    render(<Buttons label="Save" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenNthCalledWith(2, 2);
  });
});
