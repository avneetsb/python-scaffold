import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_TRADES } from "../../finance/tradebook";
import { TradeDetailDrawer } from "./trade-detail-drawer";

// TradeDetailDrawer (research trade-detail-drawer.md): the drawer is the overlay kernel, opened by its button, closed
// by Escape or Close, with focus returned to the button. jsdom has no showModal, so open state is the open attribute.

const dialogOf = (container: HTMLElement) => container.querySelector("dialog") as HTMLDialogElement;

describe("TradeDetailDrawer open and close (overlay kernel)", () => {
  it("opens from its button and shows the trade's fields exactly", () => {
    const { container } = render(<TradeDetailDrawer />);
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "View details for T-1001" }));
    expect(dialogOf(container).hasAttribute("open")).toBe(true);
    const fields = dialogOf(container);
    expect(within(fields).getByText("100 lots")).toBeTruthy();
    expect(within(fields).getByText("$12.34")).toBeTruthy();
    expect(within(fields).getByText("$1.00")).toBeTruthy();
    expect(within(fields).getByText("$45.00")).toBeTruthy();
    expect(within(fields).getByText("breakout")).toBeTruthy();
  });

  it("Escape closes it and returns focus to the button", () => {
    const { container } = render(<TradeDetailDrawer />);
    const trigger = screen.getByRole("button", { name: "View details for T-1001" });
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.keyDown(dialogOf(container), { key: "Escape" });
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("the Close button closes it", () => {
    const { container } = render(<TradeDetailDrawer />);
    fireEvent.click(screen.getByRole("button", { name: "View details for T-1001" }));
    fireEvent.click(within(dialogOf(container)).getByRole("button", { name: "Close" }));
    expect(dialogOf(container).hasAttribute("open")).toBe(false);
  });
});

describe("TradeDetailDrawer values and empty state", () => {
  it("an open trade reads Open for P&L and a trade without tags reads No tags", () => {
    const { container } = render(<TradeDetailDrawer trade={SAMPLE_TRADES[2]} />);
    fireEvent.click(screen.getByRole("button", { name: "View details for T-1003" }));
    expect(within(dialogOf(container)).getByText("Open")).toBeTruthy();
    expect(within(dialogOf(container)).getByText("No tags")).toBeTruthy();
  });

  it("with no trade the trigger is disabled and the drawer says no trade is selected", () => {
    const { container } = render(<TradeDetailDrawer trade={null} />);
    expect(
      (screen.getByRole("button", { name: "View details" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(within(dialogOf(container)).getByText("No trade selected.")).toBeTruthy();
  });
});

describe("TradeDetailDrawer frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TradeDetailDrawer />);
    const root = container.querySelector("[data-trade-detail-drawer-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("trade-detail-drawer");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container trade-detail-drawer (min-width: 640px)",
    );
  });
});
