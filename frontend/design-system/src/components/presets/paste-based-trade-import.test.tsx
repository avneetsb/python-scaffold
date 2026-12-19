import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PasteBasedTradeImport } from "./paste-based-trade-import";

// PasteBasedTradeImport (research fin-tradebook.md, import): pasted CSV is parsed exactly, every bad row is named,
// a blank side is read from the sign of the quantity, and import is all or nothing.

const SAMPLE = [
  "Trade ID,Symbol,Side,Date,Quantity,Price,Fee,P&L,Tags",
  "T-2001,ACME,buy,2026-12-01,100,12.34,1.00,45.00,breakout",
  "T-2002,BETA,,2026-12-03,-50,40.00,0.50,,news",
].join("\n");

const status = () => screen.getByRole("status").textContent;
const importButton = () =>
  screen.getByRole("button", { name: "Import trades" }) as HTMLButtonElement;
const paste = (text: string) =>
  fireEvent.change(screen.getByRole("textbox", { name: /Trade rows/ }), {
    target: { value: text },
  });

describe("PasteBasedTradeImport preview (exact values)", () => {
  it("previews each parsed trade, with a blank side read from a negative quantity", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} />);
    expect(status()).toBe("Ready to import 2 trades.");
    const table = screen.getByRole("table", { name: "Trades to import" });
    const row = within(table).getByText("T-2002").closest("tr") as HTMLElement;
    expect(
      within(row)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["T-2002", "BETA", "Sell", "2026-12-03", "50", "$40.00"]);
  });

  it("names each bad row and keeps import disabled", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} />);
    paste(SAMPLE.replace("2026-12-03", "03/12/2026"));
    expect(status()).toBe("Fix 1 problem before importing.");
    expect(screen.getByRole("alert").textContent).toBe("Row 3: Date must be YYYY-MM-DD.");
    expect(importButton().disabled).toBe(true);
  });

  it("a price with more decimals than the currency is named", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} />);
    paste(SAMPLE.replace("12.34", "12.345"));
    expect(screen.getByText("Row 2: Price must be a decimal amount in USD.")).toBeTruthy();
  });

  it("uses the currency given for money in the preview", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} currency="EUR" />);
    const row = screen.getByText("T-2001").closest("tr") as HTMLElement;
    expect(within(row).getByText("€12.34")).toBeTruthy();
  });
});

describe("PasteBasedTradeImport import action", () => {
  it("calls onImport with the parsed trades when the text is clean", () => {
    const onImport = vi.fn();
    render(<PasteBasedTradeImport initialText={SAMPLE} onImport={onImport} />);
    fireEvent.click(importButton());
    expect(onImport).toHaveBeenCalledTimes(1);
    const trades = onImport.mock.calls[0]?.[0] as { id: string; priceMinor: bigint }[];
    expect(trades.map((t) => t.id)).toEqual(["T-2001", "T-2002"]);
    expect(trades[0]?.priceMinor).toBe(1234n);
  });

  it("with an empty box says to paste, and disables import", () => {
    render(<PasteBasedTradeImport initialText="" />);
    expect(status()).toBe("Paste CSV text to preview trades.");
    expect(importButton().disabled).toBe(true);
  });

  it("a header with no rows says so and disables import", () => {
    render(<PasteBasedTradeImport initialText="Symbol,Side,Date,Quantity,Price" />);
    expect(status()).toBe("No trade rows under the header.");
    expect(importButton().disabled).toBe(true);
  });

  it("a header missing a required column names the column", () => {
    render(<PasteBasedTradeImport initialText="Symbol,Side,Date,Quantity" />);
    expect(screen.getByRole("alert").textContent).toBe("Missing column: price");
    expect(importButton().disabled).toBe(true);
  });

  it("while loading, says it is importing and disables import", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} loading />);
    expect(status()).toBe("Importing trades…");
    expect(importButton().disabled).toBe(true);
  });

  it("shows a parent error as an alert", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} error="The broker file was rejected." />);
    expect(screen.getByRole("alert").textContent).toBe("The broker file was rejected.");
  });

  it("the paste box is labeled, and spell checking is off for the CSV text", () => {
    render(<PasteBasedTradeImport initialText={SAMPLE} />);
    const box = screen.getByRole("textbox", { name: /Trade rows/ });
    expect(box.getAttribute("spellcheck")).toBe("false");
  });
});

describe("PasteBasedTradeImport frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PasteBasedTradeImport />);
    const root = container.querySelector("[data-paste-based-trade-import-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("paste-based-trade-import");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container paste-based-trade-import (min-width: 640px)",
    );
  });
});
