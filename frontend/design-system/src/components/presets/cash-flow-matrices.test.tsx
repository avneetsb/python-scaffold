import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { CashFlowMatrices, netFlows } from "./cash-flow-matrices";

describe("CashFlowMatrices (research cash-flow-matrices.md)", () => {
  it("computes net per period, negative when outflow exceeds inflow", () => {
    expect(
      netFlows([
        { period: "Jan", inflowCents: 50000, outflowCents: 42000 },
        { period: "Feb", inflowCents: 30000, outflowCents: 36000 },
      ]),
    ).toEqual([
      { period: "Jan", net: 8000 },
      { period: "Feb", net: -6000 },
    ]);
  });

  it("names the grid and gives each period a row with its net", () => {
    render(<CashFlowMatrices label="Cash flow" />);
    const table = screen.getByRole("table", { name: "Cash flow" });
    const feb = within(table).getByRole("rowheader", { name: "Feb" }).parentElement;
    expect(feb?.getAttribute("data-net")).toBe("-6000");
    expect(feb?.textContent).toBe("Feb3000036000-6000");
  });

  it("says so when there are no periods and announces loading and errors", () => {
    const { rerender } = render(<CashFlowMatrices periods={[]} />);
    expect(screen.getByText("No periods to show.")).toBeTruthy();
    rerender(<CashFlowMatrices loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading cash flow…");
    rerender(<CashFlowMatrices error="Flows unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Flows unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CashFlowMatrices />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container cashflow (min-width: 640px)");
    const root = container.querySelector("[data-cash-flow-matrices-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
