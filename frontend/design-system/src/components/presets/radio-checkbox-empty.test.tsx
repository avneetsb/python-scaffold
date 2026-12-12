import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CheckboxGroups } from "./checkbox-groups";
import { RadioButtons } from "./radio-buttons";

/** State matrix: with no options the group says so instead of rendering an empty control. */
describe("radio and checkbox group states", () => {
  it("says so when a radio group has no options", () => {
    render(<RadioButtons options={[]} label="Billing period" />);
    expect(screen.getByText("No options available.")).toBeTruthy();
    expect(screen.queryByRole("radiogroup")).toBeNull();
  });

  it("says so when a checkbox group has no options", () => {
    render(<CheckboxGroups options={[]} label="Notify me by" />);
    expect(screen.getByText("No options available.")).toBeTruthy();
  });

  it("offers each option of a populated radio group", () => {
    render(<RadioButtons options={[{ value: "a", label: "Alpha" }]} />);
    expect(screen.getByRole("radio", { name: "Alpha" })).toBeTruthy();
  });
});
