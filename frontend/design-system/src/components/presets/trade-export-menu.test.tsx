import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_TRADES } from "../../finance/tradebook";
import { TradeExportMenu } from "./trade-export-menu";

// TradeExportMenu (research fin-tradebook.md, export): CSV by default, original column names, the link holds the exact
// CSV, and the menu follows the WAI-ARIA menu button pattern (focus to the first item, Escape returns focus).

const openMenu = () => fireEvent.click(screen.getByRole("button", { name: "Export trades" }));
const linkText = () =>
  decodeURIComponent(
    (screen.getByRole("link") as HTMLAnchorElement).href.split(",").slice(1).join(","),
  );

describe("TradeExportMenu menu (WAI-ARIA menu button)", () => {
  it("the trigger reports the menu and its expanded state", () => {
    render(<TradeExportMenu />);
    const trigger = screen.getByRole("button", { name: "Export trades" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    openMenu();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("menu", { name: "Export trades" })).toBeTruthy();
  });

  it("opening focuses the first item; ArrowDown, End and Home move between items", () => {
    render(<TradeExportMenu />);
    openMenu();
    const first = screen.getByRole("menuitem", { name: "All trades (5) as CSV" });
    const second = screen.getByRole("menuitem", { name: "Shown trades (5) as CSV" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first.parentElement?.parentElement as HTMLElement, { key: "ArrowDown" });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second, { key: "Home" });
    expect(document.activeElement).toBe(first);
  });

  it("Escape closes the menu and returns focus to the trigger", () => {
    render(<TradeExportMenu />);
    const trigger = screen.getByRole("button", { name: "Export trades" });
    openMenu();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "All trades (5) as CSV" }), {
      key: "Escape",
    });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});

describe("TradeExportMenu export (exact CSV)", () => {
  it("exporting the shown trades links to exactly their CSV", () => {
    const onlyTwo = [SAMPLE_TRADES[0], SAMPLE_TRADES[2]].filter(
      (t): t is (typeof SAMPLE_TRADES)[number] => t !== undefined,
    );
    render(<TradeExportMenu shown={onlyTwo} />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Shown trades (2) as CSV" }));
    expect(screen.getByRole("status").textContent).toBe("Prepared 2 trades for export as CSV.");
    const link = screen.getByRole("link", { name: "Download trades.csv" });
    expect(link.getAttribute("download")).toBe("trades.csv");
    expect(linkText()).toBe(
      [
        "Trade ID,Symbol,Side,Date,Quantity,Price,Fee,P&L,Tags",
        "T-1001,ACME,buy,2026-12-01,100,12.34,1.00,45.00,breakout",
        "T-1003,GAMMA,sell,2026-12-04,200,8.10,1.25,,",
        "",
      ].join("\r\n"),
    );
  });

  it("choosing all trades counts every trade and returns focus to the trigger", () => {
    render(<TradeExportMenu />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "All trades (5) as CSV" }));
    expect(screen.getByRole("status").textContent).toBe("Prepared 5 trades for export as CSV.");
    expect(linkText().split("\r\n")).toHaveLength(7);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Export trades" }));
  });

  it("with no shown trades, says so and offers no link", () => {
    render(<TradeExportMenu shown={[]} />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Shown trades (0) as CSV" }));
    expect(screen.getByRole("status").textContent).toBe("No shown trades to export.");
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("TradeExportMenu empty state", () => {
  it("with no trades the trigger is disabled and says there is nothing to export", () => {
    render(<TradeExportMenu trades={[]} />);
    expect(
      (screen.getByRole("button", { name: "Export trades" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("No trades to export.");
  });
});

describe("TradeExportMenu frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TradeExportMenu />);
    const root = container.querySelector("[data-trade-export-menu-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("trade-export-menu");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container trade-export-menu (min-width: 640px)",
    );
  });
});
