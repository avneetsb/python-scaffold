import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  TradeJournalEntryEditor,
  emptyTradeDraft,
  notional,
  validateTradeDraft,
  type TradeDraft,
} from "./trade-journal-entry-editor";
import { money } from "../../finance/money";

// TradeJournalEntryEditor (research trade-journal-entry-editor.md): the core fields are required, the notional value
// is exact, and a failed save names the field and does not call onSave.

const rules = { currency: "USD", lotSize: 10, tickSizeMinor: 1 };
const validDraft: TradeDraft = {
  symbol: "ACME",
  side: "buy",
  quantity: "100",
  price: "12.34",
  setup: "Breakout",
  emotion: "calm",
  intensity: 2,
  trigger: "Close above prior high",
};

describe("validateTradeDraft (exact rules)", () => {
  it("accepts a whole number of lots at a price on the tick grid", () => {
    expect(validateTradeDraft(validDraft, rules)).toEqual({});
  });

  it("names each required field that fails", () => {
    expect(validateTradeDraft({ ...validDraft, symbol: "  " }, rules).symbol).toBe(
      "Enter a symbol.",
    );
    expect(validateTradeDraft({ ...validDraft, quantity: "15" }, rules).quantity).toBe(
      "Quantity must be a multiple of 10.",
    );
    expect(validateTradeDraft({ ...validDraft, quantity: "1.5" }, rules).quantity).toBe(
      "Enter a whole number of lots.",
    );
    expect(validateTradeDraft({ ...validDraft, price: "" }, rules).price).toBe("Enter a price.");
    expect(validateTradeDraft({ ...validDraft, price: "12.345" }, rules).price).toBe(
      "Enter a decimal price in USD.",
    );
    expect(validateTradeDraft({ ...validDraft, price: "0.00" }, rules).price).toBe(
      "Price must be above zero.",
    );
  });

  it("rejects a price that is off the tick grid, naming the tick", () => {
    const coarse = { currency: "USD", lotSize: 1, tickSizeMinor: 5 };
    expect(validateTradeDraft({ ...validDraft, price: "12.34" }, coarse).price).toBe(
      "Price must be a multiple of 0.05.",
    );
    expect(validateTradeDraft({ ...validDraft, price: "12.35" }, coarse)).toEqual({});
  });
});

describe("notional (exact minor units)", () => {
  it("multiplies quantity by the price in minor units", () => {
    expect(notional(validDraft, "USD")).toEqual(money(123400, "USD"));
  });
});

describe("TradeJournalEntryEditor input dependence", () => {
  it("shows the notional value of the typed quantity and price", () => {
    render(<TradeJournalEntryEditor initial={validDraft} />);
    expect(screen.getByText("Notional: $1,234.00")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "200" } });
    expect(screen.getByText("Notional: $2,468.00")).toBeTruthy();
  });

  it("says the notional is unknown while a required field is invalid", () => {
    render(<TradeJournalEntryEditor initial={{ ...validDraft, price: "" }} />);
    expect(screen.getByText("Notional: enter a valid quantity and price.")).toBeTruthy();
  });

  it("does not save and names the failing field when a required field is invalid", () => {
    const onSave = vi.fn();
    render(<TradeJournalEntryEditor initial={validDraft} lotSize={10} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "15" } });
    fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
    expect(onSave).not.toHaveBeenCalled();
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Quantity must be a multiple of 10.");
    expect(screen.getByLabelText("Quantity").getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("saves the draft as typed when every required field passes", () => {
    const onSave = vi.fn();
    render(<TradeJournalEntryEditor initial={validDraft} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Trigger"), { target: { value: "Retest held" } });
    fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith({ ...validDraft, trigger: "Retest held" });
    expect(screen.getByRole("status").textContent).toBe("Entry saved.");
  });
});

describe("TradeJournalEntryEditor frame (research trade-journal-entry-editor.md)", () => {
  it("names its region and labels every field", () => {
    render(<TradeJournalEntryEditor label="Trade journal entry" />);
    expect(screen.getByRole("region", { name: "Trade journal entry" })).toBeTruthy();
    for (const name of [
      "Symbol",
      "Side",
      "Quantity",
      "Entry price",
      "Setup",
      "Emotion",
      "Intensity",
      "Trigger",
    ]) {
      expect(screen.getByLabelText(name)).toBeTruthy();
    }
  });

  it("starts empty with the core fields and a Buy side", () => {
    render(<TradeJournalEntryEditor initial={emptyTradeDraft} />);
    expect((screen.getByLabelText("Symbol") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Side") as HTMLSelectElement).value).toBe("buy");
    expect(screen.getByText("Notional: enter a valid quantity and price.")).toBeTruthy();
  });

  it("disables every field and the save button when disabled", () => {
    render(<TradeJournalEntryEditor disabled />);
    expect((screen.getByLabelText("Symbol") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText("Emotion") as HTMLSelectElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Save entry" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect(
      screen.getByRole("region", { name: "Trade journal entry" }).getAttribute("aria-disabled"),
    ).toBe("true");
  });

  it("states the loading and error cases", () => {
    const { rerender } = render(<TradeJournalEntryEditor loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading trade…");
    rerender(<TradeJournalEntryEditor error="Journal unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Journal unavailable");
  });

  it("is an inline-size container and emits its md container rule and a 44px field", () => {
    const { container } = render(<TradeJournalEntryEditor />);
    const root = container.querySelector("[data-trade-journal-entry-editor-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("trade-journal-entry-editor");
    const css = container.querySelector("style")?.textContent ?? "";
    expect(css).toContain("@container trade-journal-entry-editor (min-width: 640px)");
    expect(css).toContain("min-height: 44px");
  });
});
