import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DialogBoxes } from "./dialog-boxes";
import { FormSections, filledRequired } from "./form-sections";
import { gridColumns } from "./image-grids";
import { ImageGrids } from "./image-grids";
import { MultiSelectChips } from "./multi-select-chips";

describe("MultiSelectChips", () => {
  it("toggles chips and reports the selection in list order", () => {
    const onChange = vi.fn();
    render(<MultiSelectChips onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Bug" }));
    fireEvent.click(screen.getByRole("button", { name: "Urgent" }));
    expect(onChange).toHaveBeenLastCalledWith(["Urgent", "Bug"]);
    expect(screen.getByRole("button", { name: "Bug" }).getAttribute("aria-pressed")).toBe("true");
  });
});

describe("DialogBoxes", () => {
  it("reports the answer and closes", () => {
    const onAnswer = vi.fn();
    render(<DialogBoxes onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onAnswer).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("filledRequired", () => {
  it("counts required fields with a non-blank value", () => {
    expect(filledRequired({ name: "Ada", email: "  " }, ["name", "email"])).toBe(1);
    expect(filledRequired({}, ["name"])).toBe(0);
  });
});

describe("FormSections", () => {
  it("states how many required fields are complete", () => {
    render(<FormSections required={["name", "email"]} values={{ name: "Ada", email: "" }} />);
    expect(screen.getByText("1 of 2 required complete")).toBeInTheDocument();
  });
});

describe("gridColumns and ImageGrids", () => {
  it("bounds the column count to 1 to 6", () => {
    expect(gridColumns(0)).toBe(1);
    expect(gridColumns(20)).toBe(6);
    expect(gridColumns(Number.NaN)).toBe(3);
  });

  it("renders the bounded column count and one tile per image", () => {
    const { container } = render(<ImageGrids columns={9} />);
    expect(container.querySelector("[data-columns]")?.getAttribute("data-columns")).toBe("6");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
});
