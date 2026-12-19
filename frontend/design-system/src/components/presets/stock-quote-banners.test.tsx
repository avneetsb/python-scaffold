import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StockQuoteBanners } from "./stock-quote-banners";

// StockQuoteBanners (research stock-quote-banners.md): the change is computed from the price, and a missing previous
// close is named rather than shown as no change.

describe("StockQuoteBanners input dependence", () => {
  it("shows a signed change and percentage for a rise", () => {
    render(<StockQuoteBanners symbol="ACME" price={102} previousClose={100} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("+$2.00 (+2%)");
    expect(status.getAttribute("data-direction")).toBe("up");
  });

  it("changes its output when the price changes", () => {
    const { rerender } = render(
      <StockQuoteBanners symbol="ACME" price={102} previousClose={100} />,
    );
    rerender(<StockQuoteBanners symbol="ACME" price={90} previousClose={100} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("-$10.00 (-10%)");
    expect(status.getAttribute("data-direction")).toBe("down");
  });

  it("names the missing previous close instead of showing a change", () => {
    render(<StockQuoteBanners symbol="ACME" price={50} previousClose={0} />);
    expect(screen.getByText("No previous close, so no change is shown.")).toBeTruthy();
  });
});

describe("StockQuoteBanners frame (research stock-quote-banners.md)", () => {
  it("names its region after the symbol", () => {
    render(<StockQuoteBanners symbol="ACME" />);
    expect(screen.getByRole("region", { name: "ACME quote" })).toBeTruthy();
  });

  it("states the loading and error cases", () => {
    const { rerender } = render(<StockQuoteBanners symbol="ACME" loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading ACME quote…");
    rerender(<StockQuoteBanners symbol="ACME" error="Quote unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Quote unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<StockQuoteBanners />);
    const root = container.querySelector("[data-stock-quote-banners-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("stock-quote-banners");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container stock-quote-banners (min-width: 640px)",
    );
  });
});
