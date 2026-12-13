import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ReceiptViewers, receiptTotals } from "./receipt-viewers";

// Receipt viewer (ADR-0014, tranche 3 data display): exact integer-cent totals, and output that depends on input.

const receipt = [
  { description: "Coffee", amountCents: 450 },
  { description: "Bagel", amountCents: 325 },
  { description: "Juice", amountCents: 300 },
];

describe("receiptTotals", () => {
  it("sums in integer cents and names the largest line", () => {
    expect(receiptTotals(receipt)).toEqual({
      count: 3,
      subtotalCents: 1075,
      largest: { description: "Coffee", amountCents: 450 },
    });
  });

  it("drops non-integer amounts and lines without a description", () => {
    const totals = receiptTotals([
      ...receipt,
      { description: "Bad", amountCents: 1.5 },
      { description: "", amountCents: 10 },
    ]);
    expect(totals.count).toBe(3);
    expect(totals.subtotalCents).toBe(1075);
  });

  it("returns an empty summary for no lines", () => {
    expect(receiptTotals([])).toEqual({ count: 0, subtotalCents: 0, largest: null });
  });
});

describe("ReceiptViewers", () => {
  it("shows each line with its formatted amount and the total", () => {
    render(<ReceiptViewers lines={receipt} />);
    expect(screen.getByText(/Coffee \$4\.50/)).toBeTruthy();
    expect(screen.getByText(/Total \$10\.75; largest item Coffee/)).toBeTruthy();
    expect(screen.getByRole("region", { name: "Receipt of 3 items, total $10.75" })).toBeTruthy();
  });

  it("depends on its input", () => {
    const { container: a } = render(<ReceiptViewers lines={receipt} />);
    const { container: b } = render(
      <ReceiptViewers lines={[{ description: "Tea", amountCents: 100 }]} />,
    );
    expect(a.textContent).not.toBe(b.textContent);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<ReceiptViewers lines={[]} />);
    expect(container.textContent).toContain("No data to show.");
  });
});

describe("ReceiptViewers frame (research receipt-viewers.md)", () => {
  it("names its region and states the loading and error cases", () => {
    const { rerender } = render(<ReceiptViewers loading title="Receipt" />);
    expect(screen.getByRole("status").textContent).toBe("Loading receipt…");
    rerender(<ReceiptViewers error="Receipt unavailable" title="Receipt" />);
    expect(screen.getByRole("alert").textContent).toBe("Receipt unavailable");
    rerender(<ReceiptViewers lines={receipt} title="Receipt" />);
    expect(screen.getByRole("region", { name: "Receipt" })).toBeTruthy();
  });

  it("formats amounts in the ISO currency it is given", () => {
    render(<ReceiptViewers lines={[{ description: "Tea", amountCents: 1250 }]} currency="EUR" />);
    expect(screen.getByText(/Tea €12\.50/)).toBeTruthy();
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ReceiptViewers lines={receipt} />);
    const root = container.querySelector("[data-receipt-viewers-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("receipt-viewers");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container receipt-viewers (min-width: 640px)",
    );
  });
});
