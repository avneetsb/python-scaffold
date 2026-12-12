import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CheckboxGroups } from "./checkbox-groups";
import { Checkboxes } from "./checkboxes";
import { IndeterminateTriStateCheckboxes } from "./indeterminate-tri-state-checkboxes";

// Behaviour tests for the checkbox family (tranche 2, ADR-0014): each asserts what the control does
// with input, not only that it renders.

describe("Checkboxes", () => {
  it("toggles and reports the new checked state", () => {
    const onChange = vi.fn();
    render(<Checkboxes label="Accept" onChange={onChange} />);
    const box = screen.getByLabelText("Accept") as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(box.checked).toBe(true);
  });

  it("is disabled, so browsers do not deliver user clicks to it", () => {
    // jsdom still dispatches clicks to disabled inputs, so assert the disabled state the browser enforces.
    render(<Checkboxes label="Locked" disabled />);
    expect((screen.getByLabelText("Locked") as HTMLInputElement).disabled).toBe(true);
  });
});

describe("CheckboxGroups", () => {
  it("starts with the default-checked option selected", () => {
    render(<CheckboxGroups label="Notify" />);
    expect((screen.getByLabelText("Email") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("SMS") as HTMLInputElement).checked).toBe(false);
  });

  it("reports the full selected set when an option is added", () => {
    const onChange = vi.fn();
    render(<CheckboxGroups label="Notify" onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("SMS"));
    const reported = onChange.mock.calls.at(-1)?.[0] as string[];
    expect(reported).toHaveLength(2);
    expect(reported).toEqual(expect.arrayContaining(["email", "sms"]));
  });
});

describe("IndeterminateTriStateCheckboxes", () => {
  it("is mixed when some but not all items are selected", () => {
    render(<IndeterminateTriStateCheckboxes label="All channels" />);
    const parent = screen.getByLabelText("All channels");
    expect(parent.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(screen.getByLabelText("Email"));
    expect(parent.getAttribute("aria-checked")).toBe("mixed");
  });

  it("selects every item from the parent, then clears them all", () => {
    const onChange = vi.fn();
    render(<IndeterminateTriStateCheckboxes label="All" items={["A", "B"]} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("All"));
    expect(onChange).toHaveBeenLastCalledWith(["A", "B"]);
    expect((screen.getByLabelText("A") as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByLabelText("All"));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect((screen.getByLabelText("B") as HTMLInputElement).checked).toBe(false);
  });

  it("reports the selection when a single child changes", () => {
    const onChange = vi.fn();
    render(
      <IndeterminateTriStateCheckboxes label="All" items={["A", "B", "C"]} onChange={onChange} />,
    );
    fireEvent.click(screen.getByLabelText("B"));
    expect(onChange).toHaveBeenLastCalledWith(["B"]);
  });
});
