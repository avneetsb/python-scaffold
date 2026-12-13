import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarketWatchList, watchRows, type WatchedSymbol } from "./market-watch-list";

// MarketWatchList (research financial-tickers, fin-numerics): the change is exact in minor units and basis points, a
// missing previous close shows no percentage, and the filter is a labeled search field.

const symbols: WatchedSymbol[] = [
  { symbol: "ACME", lastMinor: 10250, previousCloseMinor: 10000 },
  { symbol: "GLOBEX", lastMinor: 9000, previousCloseMinor: 10000 },
  { symbol: "INITECH", lastMinor: 4550, previousCloseMinor: 0 },
];

describe("watchRows (exact change in minor units and basis points)", () => {
  it("ACME is up 250 minor units, which is 250 basis points", () => {
    expect(watchRows(symbols, "")[0]).toEqual({
      symbol: "ACME",
      lastMinor: 10250n,
      changeMinor: 250n,
      changeBps: 250n,
    });
  });

  it("GLOBEX is down 1000 minor units, which is -1000 basis points", () => {
    expect(watchRows(symbols, "")[1]).toMatchObject({ changeMinor: -1000n, changeBps: -1000n });
  });

  it("a symbol with no previous close has no basis-point change", () => {
    expect(watchRows(symbols, "")[2]?.changeBps).toBeNull();
  });

  it("the filter is a case-insensitive substring match on the symbol", () => {
    expect(watchRows(symbols, " glo ").map((r) => r.symbol)).toEqual(["GLOBEX"]);
  });
});

describe("MarketWatchList input dependence", () => {
  it("writes the last price, the signed change and the signed percentage with its direction", () => {
    const { container } = render(<MarketWatchList symbols={symbols} />);
    const acme = container.querySelector('[data-symbol="ACME"]') as HTMLElement;
    expect(acme.getAttribute("data-direction")).toBe("up");
    expect(acme.textContent).toBe("ACME$102.50+$2.50+2.5% up");
    const globex = container.querySelector('[data-symbol="GLOBEX"]') as HTMLElement;
    expect(globex.textContent).toBe("GLOBEX$90.00-$10.00-10% down");
  });

  it("says there is no previous close instead of showing a percentage", () => {
    const { container } = render(<MarketWatchList symbols={symbols} />);
    const initech = container.querySelector('[data-symbol="INITECH"]') as HTMLElement;
    expect(initech.textContent).toContain("no previous close");
  });

  it("filters the list and announces how many symbols are shown", () => {
    render(<MarketWatchList symbols={symbols} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "acme" } });
    expect(screen.getByRole("status").textContent).toBe("Showing 1 of 3 symbols.");
  });

  it("says so when the filter matches nothing", () => {
    render(<MarketWatchList symbols={symbols} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByText(/No symbol matches/)).toBeTruthy();
  });

  it("says so when the watch list is empty", () => {
    render(<MarketWatchList symbols={[]} />);
    expect(screen.getByText("No symbols on the watch list.")).toBeTruthy();
  });
});

describe("MarketWatchList frame (labeled filter, container query)", () => {
  it("names the filter field and is an inline-size container with its md rule", () => {
    const { container } = render(<MarketWatchList />);
    expect(screen.getByLabelText("Filter symbols")).toBeTruthy();
    const root = container.querySelector("[data-market-watch-list-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("market-watch-list");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container market-watch-list (min-width: 640px)",
    );
  });
});
