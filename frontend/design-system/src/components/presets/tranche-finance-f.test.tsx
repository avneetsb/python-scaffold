import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EditableDataGrids, commitNumber } from "./editable-data-grids";
import { GeneralLedgerGrids, ledgerRows } from "./general-ledger-grids";
import { CashFlowMatrices, netFlows } from "./cash-flow-matrices";

describe("commitNumber", () => {
  it("accepts a finite number and keeps the current value otherwise", () => {
    expect(commitNumber(" 42 ", 10)).toBe(42);
    expect(commitNumber("", 10)).toBe(10);
    expect(commitNumber("abc", 10)).toBe(10);
  });
});

describe("EditableDataGrids", () => {
  it("commits a valid edit and reports it", () => {
    const onCommit = vi.fn();
    render(<EditableDataGrids initial={[10]} onCommit={onCommit} />);
    const cell = screen.getByLabelText("Quantities row 1");
    fireEvent.change(cell, { target: { value: "25" } });
    fireEvent.blur(cell);
    expect(onCommit).toHaveBeenCalledWith(0, 25);
  });

  it("rejects a non-numeric edit and flags the cell", () => {
    const onCommit = vi.fn();
    render(<EditableDataGrids initial={[10]} onCommit={onCommit} />);
    const cell = screen.getByLabelText("Quantities row 1");
    fireEvent.change(cell, { target: { value: "ten" } });
    fireEvent.blur(cell);
    expect(onCommit).not.toHaveBeenCalled();
    expect(cell.getAttribute("aria-invalid")).toBe("true");
  });
});

describe("ledgerRows and GeneralLedgerGrids", () => {
  it("runs the balance forward and shows the closing figure", () => {
    expect(
      ledgerRows(100, [
        { id: "a", amountCents: -30 },
        { id: "b", amountCents: 50 },
      ]).map((r) => r.balance),
    ).toEqual([70, 120]);
    render(
      <GeneralLedgerGrids
        opening={100}
        lines={[
          { id: "a", amountCents: -30 },
          { id: "b", amountCents: 50 },
        ]}
      />,
    );
    expect(screen.getByText("Closing")).toBeInTheDocument();
    expect(screen.getByText("Closing").closest("tr")?.textContent).toContain("120");
  });
});

describe("netFlows and CashFlowMatrices", () => {
  it("computes net per period, negative when outflow exceeds inflow", () => {
    expect(
      netFlows([
        { period: "a", inflowCents: 50000, outflowCents: 42000 },
        { period: "b", inflowCents: 30000, outflowCents: 36000 },
      ]),
    ).toEqual([
      { period: "a", net: 8000 },
      { period: "b", net: -6000 },
    ]);
  });

  it("shows each period's net", () => {
    const { container } = render(<CashFlowMatrices />);
    expect(container.querySelector('[data-net="-6000"]')).not.toBeNull();
  });
});
