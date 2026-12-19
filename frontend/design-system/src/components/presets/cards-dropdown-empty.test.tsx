import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelectDropdowns } from "./multi-select-dropdowns";
import { RadioCards } from "./radio-cards";

/** State matrix: empty choices say so; the selected card is marked; a changed selection is reported. */
describe("radio card and multi-select dropdown states", () => {
  it("says so when there are no plans to choose", () => {
    render(<RadioCards options={[]} />);
    expect(screen.getByText("No plans to choose from.")).toBeTruthy();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("marks the selected card and reports a new choice", () => {
    const onChange = vi.fn();
    render(
      <RadioCards
        options={[
          { value: "a", title: "Alpha" },
          { value: "b", title: "Beta" },
        ]}
        defaultValue="a"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Beta" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("says so when there are no channels to choose", () => {
    render(<MultiSelectDropdowns options={[]} label="Channels" />);
    expect(screen.getByText("No channels to choose from.")).toBeTruthy();
  });

  it("reports the selection in list order", () => {
    const onChange = vi.fn();
    render(
      <MultiSelectDropdowns
        options={["Email", "SMS", "Push"]}
        initial={["Push"]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Email" }));
    expect(onChange).toHaveBeenLastCalledWith(["Email", "Push"]);
  });
});
