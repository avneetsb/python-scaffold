import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { GeneralLedgerGrids, ledgerRows } from "./general-ledger-grids";

const LINES = [
  { id: "a", amountCents: -30 },
  { id: "b", amountCents: 50 },
];

describe("GeneralLedgerGrids (research general-ledger-grids.md)", () => {
  it("runs the balance forward from the opening balance", () => {
    expect(ledgerRows(100, LINES).map((r) => r.balance)).toEqual([70, 120]);
    expect(ledgerRows(100, [{ id: "x", amountCents: Number.NaN }]).map((r) => r.balance)).toEqual([
      100,
    ]);
  });

  it("names the ledger by account and shows the closing figure in the footer", () => {
    render(<GeneralLedgerGrids account="Cash" opening={100} lines={LINES} />);
    const table = screen.getByRole("table", { name: "Cash ledger" });
    expect(within(table).getByRole("columnheader", { name: "Balance" })).toBeTruthy();
    expect(screen.getByRole("rowheader", { name: "Closing" }).closest("tr")?.textContent).toBe(
      "Closing120",
    );
  });

  it("says so when there are no movements and announces loading and errors", () => {
    const { rerender } = render(<GeneralLedgerGrids opening={100} lines={[]} />);
    expect(screen.getByText("No movements in this period.")).toBeTruthy();
    rerender(<GeneralLedgerGrids loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading ledger…");
    rerender(<GeneralLedgerGrids error="Ledger unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Ledger unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<GeneralLedgerGrids />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container ledger (min-width: 640px)");
    const root = container.querySelector("[data-general-ledger-grids-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
