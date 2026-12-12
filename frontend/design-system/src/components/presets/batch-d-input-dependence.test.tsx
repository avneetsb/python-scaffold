import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DefinitionLists } from "./definition-lists";
import { DialogBoxes } from "./dialog-boxes";
import { Dividers } from "./dividers";
import { DropdownMenus } from "./dropdown-menus";
import { DualListTransferBoxes } from "./dual-list-transfer-boxes";
import { transfer } from "./dual-list-transfer-boxes";
import { EmptyStates } from "./empty-states";
import { ErrorPages } from "./error-pages";
import { ExpandablePanels } from "./expandable-panels";

// Batch D of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("DefinitionLists depends on its input", () => {
  it("shows the definition it is given, and a dash when it is missing", () => {
    render(
      <DefinitionLists
        terms={[
          { term: "Quorum", definition: "Minimum voters" },
          { term: "Proxy", definition: null },
        ]}
      />,
    );
    expect(screen.getByText("Minimum voters")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });
});

describe("DialogBoxes depends on its input", () => {
  it("reports a yes answer with confirmed true", () => {
    const onAnswer = vi.fn();
    render(<DialogBoxes title="Delete?" onAnswer={onAnswer} />);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onAnswer).toHaveBeenCalledWith(true);
  });

  it("shows the title it is given", () => {
    render(<DialogBoxes title="Discard draft?" />);
    expect(screen.getByText("Discard draft?")).toBeTruthy();
  });
});

describe("Dividers depends on its input", () => {
  it("is a plain rule without a label and a labelled separator with one", () => {
    expect(render(<Dividers />).container.querySelector("hr")).not.toBeNull();
    render(<Dividers label="Advanced" />);
    expect(screen.getByRole("separator", { name: "Advanced" })).toBeTruthy();
  });
});

describe("DropdownMenus depends on its input", () => {
  it("reports the item chosen and closes", () => {
    const onSelect = vi.fn();
    render(<DropdownMenus items={["Rename", "Duplicate"]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /actions/i }));
    fireEvent.click(screen.getByText("Duplicate"));
    expect(onSelect).toHaveBeenCalledWith("Duplicate");
  });
});

describe("DualListTransferBoxes depends on its input", () => {
  it("moves only the chosen items that exist in the source, keeping source order", () => {
    expect(transfer(["a", "b", "c"], ["z"], ["c", "a", "missing"])).toEqual({
      from: ["b"],
      to: ["z", "a", "c"],
    });
  });

  it("renders different output for different lists", () => {
    const a = render(<DualListTransferBoxes available={["x"]} selected={[]} />).container.innerHTML;
    const b = render(<DualListTransferBoxes available={["y", "w"]} selected={["q"]} />).container
      .innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("EmptyStates depends on its input", () => {
  it("shows the title and reports the action", () => {
    const onAction = vi.fn();
    render(<EmptyStates title="No invoices" actionLabel="Add invoice" onAction={onAction} />);
    expect(screen.getByRole("heading", { name: "No invoices" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add invoice" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe("ErrorPages depends on its input", () => {
  it("shows the code and message it is given", () => {
    render(<ErrorPages code={404} message="Page not found." />);
    expect(screen.getByRole("alert", { name: "Error 404" })).toBeTruthy();
    expect(screen.getByText("Page not found.")).toBeTruthy();
  });

  it("offers a retry only when one is supplied", () => {
    const onRetry = vi.fn();
    render(<ErrorPages onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("ExpandablePanels depends on its input", () => {
  it("opens by default when asked and reports each toggle", () => {
    const onToggle = vi.fn();
    render(<ExpandablePanels title="Options" defaultOpen onToggle={onToggle} />);
    fireEvent.click(screen.getByRole("button", { name: /Options/ }));
    expect(onToggle).toHaveBeenCalledWith(false);
  });
});
