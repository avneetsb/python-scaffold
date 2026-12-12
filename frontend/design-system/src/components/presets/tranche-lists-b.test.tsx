import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DualListTransferBoxes, transfer } from "./dual-list-transfer-boxes";
import { MultiSelectDropdowns, toggleOption } from "./multi-select-dropdowns";
import { TagInputs, addTag } from "./tag-inputs";
import { LikeUpvoteCounters, toggledCount } from "./like-upvote-counters";

describe("transfer", () => {
  it("moves only the chosen items that exist, keeping source order", () => {
    expect(transfer(["a", "b", "c"], ["z"], ["c", "a", "x"])).toEqual({
      from: ["b"],
      to: ["z", "a", "c"],
    });
  });
});

describe("DualListTransferBoxes", () => {
  it("moves an item to the selected list and reports it", () => {
    const onChange = vi.fn();
    render(<DualListTransferBoxes onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Add Billing" }));
    expect(onChange).toHaveBeenLastCalledWith(["Dashboard", "Billing"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Dashboard" }));
    expect(onChange).toHaveBeenLastCalledWith(["Billing"]);
  });
});

describe("toggleOption", () => {
  it("adds and removes an option, keeping list order", () => {
    expect(toggleOption(["a", "b", "c"], ["c"], "a")).toEqual(["a", "c"]);
    expect(toggleOption(["a", "b", "c"], ["a", "c"], "c")).toEqual(["a"]);
  });
});

describe("MultiSelectDropdowns", () => {
  it("reports the full selection in list order after each change", () => {
    const onChange = vi.fn();
    render(<MultiSelectDropdowns onChange={onChange} />);
    fireEvent.click(screen.getByLabelText("Push"));
    fireEvent.click(screen.getByLabelText("Email"));
    expect(onChange).toHaveBeenLastCalledWith(["Email", "Push"]);
  });
});

describe("MultiSelectDropdowns initial selection", () => {
  it("starts with the initial options selected, in list order", () => {
    render(<MultiSelectDropdowns initial={["Push", "Email"]} />);
    expect((screen.getByLabelText("Email") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("Push") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText("SMS") as HTMLInputElement).checked).toBe(false);
  });
});

describe("addTag", () => {
  it("ignores empty and duplicate tags and respects the limit", () => {
    expect(addTag(["a"], "  b ", 3)).toEqual(["a", "b"]);
    expect(addTag(["a"], "a", 3)).toEqual(["a"]);
    expect(addTag(["a"], "   ", 3)).toEqual(["a"]);
    expect(addTag(["a", "b"], "c", 2)).toEqual(["a", "b"]);
  });
});

describe("TagInputs", () => {
  it("adds a tag on Enter and stops at the limit", () => {
    const onChange = vi.fn();
    render(<TagInputs limit={1} onChange={onChange} />);
    const input = screen.getByLabelText("Keywords input");
    fireEvent.change(input, { target: { value: "design" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith(["design"]);
    expect(screen.getByRole("status").textContent).toContain("Limit of 1");
  });
});

describe("toggledCount", () => {
  it("adds and removes one like and never goes below zero", () => {
    expect(toggledCount(12, false)).toEqual({ count: 13, liked: true });
    expect(toggledCount(13, true)).toEqual({ count: 12, liked: false });
    expect(toggledCount(0, true)).toEqual({ count: 0, liked: false });
  });
});

describe("LikeUpvoteCounters", () => {
  it("toggles the like and reports the count", () => {
    const onToggle = vi.fn();
    render(<LikeUpvoteCounters initialCount={4} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: "Like (4)" }));
    expect(onToggle).toHaveBeenLastCalledWith(true, 5);
    expect(screen.getByRole("button", { name: "Like (5)" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });
});
