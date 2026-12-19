import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PositionsWithLivePL, positionRows, totalUnrealized } from "./positions-with-live-p-l";

// Positions with live P&L (research fin-pnl: basis is purchase price times quantity plus costs; unrealized is market
// value less basis). Fixtures are exact in minor units: ACME 100 at basis $10,000.00 marked at $102.50 is +$250.00.

const acme = { symbol: "ACME", qty: 100, costMinor: 1000000, markPriceMinor: 10250 };
const globex = { symbol: "GLOBEX", qty: 50, costMinor: 500000, markPriceMinor: 9000 };

describe("positionRows (exact unrealized P&L)", () => {
  it("unrealized is market value less basis: ACME gains $250.00, GLOBEX loses $500.00", () => {
    const rows = positionRows([acme, globex]);
    expect(rows[0]).toMatchObject({
      marketValueMinor: 1025000n,
      unrealizedMinor: 25000n,
      averageMinor: 10000n,
    });
    expect(rows[1]).toMatchObject({ marketValueMinor: 450000n, unrealizedMinor: -50000n });
  });

  it("the average basis rounds half away from zero (1000001 / 100 is 10000.01, so $100.00)", () => {
    const [row] = positionRows([
      { symbol: "X", qty: 100, costMinor: 1000001, markPriceMinor: 10000 },
    ]);
    expect(row?.averageMinor).toBe(10000n);
  });

  it("a flat position has no average and no P&L", () => {
    const [row] = positionRows([{ symbol: "Z", qty: 0, costMinor: 0, markPriceMinor: 500 }]);
    expect(row).toMatchObject({ averageMinor: null, unrealizedMinor: 0n });
  });

  it("the total is exact: +25000 and -50000 give -25000, which is -$250.00", () => {
    const total = totalUnrealized(positionRows([acme, globex]), "USD");
    expect(total).toEqual({ minor: -25000n, currency: "USD" });
  });
});

describe("PositionsWithLivePL input dependence", () => {
  it("writes the signed P&L and the word for its direction", () => {
    const { container } = render(<PositionsWithLivePL positions={[acme, globex]} />);
    const acmeRow = container.querySelector('[data-symbol="ACME"]') as HTMLElement;
    expect(within(acmeRow).getByText("+$250.00")).toBeTruthy();
    expect(within(acmeRow).getByText("gain")).toBeTruthy();
    const globexRow = container.querySelector('[data-symbol="GLOBEX"]') as HTMLElement;
    expect(within(globexRow).getByText("-$500.00")).toBeTruthy();
    expect(within(globexRow).getByText("loss")).toBeTruthy();
  });

  it("writes the exact total with its sign", () => {
    render(<PositionsWithLivePL positions={[acme, globex]} />);
    expect(screen.getByText(/Total unrealized P&L:/).textContent).toBe(
      "Total unrealized P&L: -$250.00",
    );
  });

  it("re-renders the market value and P&L when the mark changes", () => {
    const { rerender, container } = render(<PositionsWithLivePL positions={[acme]} />);
    rerender(<PositionsWithLivePL positions={[{ ...acme, markPriceMinor: 9900 }]} />);
    const row = container.querySelector('[data-symbol="ACME"]') as HTMLElement;
    expect(within(row).getByText("-$100.00")).toBeTruthy();
  });

  it("says so when there are no open positions", () => {
    render(<PositionsWithLivePL positions={[]} />);
    expect(screen.getByText("No open positions.")).toBeTruthy();
  });
});

describe("PositionsWithLivePL frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PositionsWithLivePL />);
    const root = container.querySelector("[data-positions-with-live-p-l-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("positions-with-live-p-l");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container positions-with-live-p-l (min-width: 640px)",
    );
  });
});
