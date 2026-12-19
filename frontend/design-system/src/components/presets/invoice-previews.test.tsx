import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { InvoicePreviews, invoiceTotals } from "./invoice-previews";

// InvoicePreviews (research invoice-previews.md): every total comes from the lines, tax is exact in basis points, and
// a line that cannot be billed is named.

const lines = [
  { description: "Design sprint", quantity: 2, unitCents: 50000 },
  { description: "Hosting", quantity: 1, unitCents: 1999 },
];

describe("invoiceTotals", () => {
  it("rounds half away from zero in basis points", () => {
    expect(invoiceTotals([{ description: "x", quantity: 1, unitCents: 5 }], 0.5)).toEqual({
      subtotal: 5,
      tax: 3,
      total: 8,
    });
  });
});

describe("InvoicePreviews input dependence", () => {
  it("changes its total when a line changes", () => {
    const { rerender } = render(<InvoicePreviews lines={lines} taxRate={0} />);
    expect(screen.getByText("Total $1,019.99")).toBeTruthy();
    rerender(
      <InvoicePreviews
        lines={[{ description: "Hosting", quantity: 1, unitCents: 1999 }]}
        taxRate={0}
      />,
    );
    expect(screen.getByText("Total $19.99")).toBeTruthy();
  });

  it("names a line it leaves out instead of dropping it silently", () => {
    render(
      <InvoicePreviews
        lines={[...lines, { description: "Free trial", quantity: 0, unitCents: 500 }]}
        taxRate={0}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe(
      "1 line is left out: quantity and unit price must be positive.",
    );
  });
});

describe("InvoicePreviews frame (research invoice-previews.md)", () => {
  it("names its region and its line-item table", () => {
    render(<InvoicePreviews label="Invoice preview" />);
    expect(screen.getByRole("region", { name: "Invoice preview" })).toBeTruthy();
    const table = screen.getByRole("table", { name: "Line items" });
    const rowHeaders = within(table)
      .getAllByRole("rowheader")
      .map((th) => th.textContent);
    expect(rowHeaders).toEqual(["Design sprint", "Hosting"]);
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<InvoicePreviews lines={[]} />);
    expect(screen.getByText("No line items to invoice.")).toBeTruthy();
    rerender(<InvoicePreviews loading label="Invoice preview" />);
    expect(screen.getByRole("status").textContent).toBe("Loading invoice preview…");
    rerender(<InvoicePreviews error="Invoice unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Invoice unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<InvoicePreviews />);
    const root = container.querySelector("[data-invoice-previews-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("invoice-previews");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container invoice-previews (min-width: 640px)",
    );
  });
});
