import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TimePickers, isValidTime } from "./time-pickers";

describe("TimePickers (research time-pickers.md)", () => {
  it("accepts only 24-hour HH:MM times", () => {
    expect(isValidTime("14:05")).toBe(true);
    expect(isValidTime("00:00")).toBe(true);
    expect(isValidTime("23:59")).toBe(true);
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("9:30")).toBe(false);
    expect(isValidTime("12:60")).toBe(false);
  });

  it("names the field by its label and reports only valid times", () => {
    const onChange = vi.fn();
    render(<TimePickers label="Start time" onChange={onChange} />);
    const field = screen.getByLabelText(/Start time/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "25:00" } });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("24-hour");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(field, { target: { value: "14:05" } });
    expect(onChange).toHaveBeenLastCalledWith("14:05");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<TimePickers label="Start time" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container time (min-width: 640px)");
    const root = container.querySelector("[data-time-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
