import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PricingCards, discountedCents } from "./pricing-cards";

describe("PricingCards (research pricing-cards.md)", () => {
  it("is a region named by the plan, and its button names the plan it chooses", () => {
    const onChoose = vi.fn();
    render(<PricingCards plan="Team" priceCents={4000} discountPercent={0} onChoose={onChoose} />);
    expect(screen.getByRole("region", { name: "Team" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Choose Team" }));
    expect(onChoose).toHaveBeenCalledWith("Team");
  });

  it("shows the struck-through price and the discounted price", () => {
    const { container, rerender } = render(
      <PricingCards plan="Team" priceCents={4000} discountPercent={10} />,
    );
    expect(container.querySelector("s")?.textContent).toBe("$40.00");
    expect(screen.getByText("$36.00 / month")).toBeTruthy();
    rerender(<PricingCards plan="Team" priceCents={4000} discountPercent={50} />);
    expect(screen.getByText("$20.00 / month")).toBeTruthy();
  });

  it("applies the discount in whole cents, clamped to 0 to 100", () => {
    expect(discountedCents(4000, 10)).toBe(3600);
    expect(discountedCents(999, 50)).toBe(500);
    expect(discountedCents(4000, 150)).toBe(0);
    expect(discountedCents(4000, -5)).toBe(4000);
  });

  it("cannot choose a plan when disabled", () => {
    const onChoose = vi.fn();
    render(<PricingCards plan="Team" disabled={true} onChoose={onChoose} />);
    const button = screen.getByRole("button", { name: "Choose Team" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onChoose).not.toHaveBeenCalled();
  });

  it("says so when no plan is named", () => {
    render(<PricingCards plan="" />);
    expect(screen.getByText("No plan selected")).toBeTruthy();
  });

  it("announces loading and error instead of the price", () => {
    const { rerender } = render(<PricingCards loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading price…");
    rerender(<PricingCards error="Price unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Price unavailable.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<PricingCards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container pricing (min-width: 640px)");
    const root = container.querySelector("[data-pricing-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
