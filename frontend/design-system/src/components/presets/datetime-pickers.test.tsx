import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { DatetimePickers, combineDatetime } from "./datetime-pickers";

describe("DatetimePickers (research datetime-pickers.md)", () => {
  it("combines a valid date and time, and gives null when either part is invalid", () => {
    expect(combineDatetime("2026-03-10", "14:05")).toBe("2026-03-10 14:05");
    expect(combineDatetime("2026-02-30", "14:05")).toBeNull();
    expect(combineDatetime("2026-03-10", "25:00")).toBeNull();
  });

  it("groups the date and time under the label", () => {
    render(<DatetimePickers label="Appointment" />);
    expect(screen.getByRole("group", { name: "Appointment" })).toBeTruthy();
    expect(screen.getByLabelText("Date")).toBeTruthy();
    expect(screen.getByLabelText("Time")).toBeTruthy();
  });

  it("reports the combined value only once both parts are valid", () => {
    const onChange = vi.fn();
    render(<DatetimePickers label="Appointment" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-03-10" } });
    expect(onChange).toHaveBeenLastCalledWith(null);
    fireEvent.change(screen.getByLabelText("Time"), { target: { value: "14:05" } });
    expect(onChange).toHaveBeenLastCalledWith("2026-03-10 14:05");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DatetimePickers label="Appointment" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container datetime (min-width: 640px)");
    const root = container.querySelector("[data-datetime-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
