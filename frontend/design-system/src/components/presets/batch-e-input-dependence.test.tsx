import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Fieldsets } from "./fieldsets";
import { Footnotes, footnoteNumbers } from "./footnotes";
import { FinancialTickers } from "./financial-tickers";
import { GhostButtons } from "./ghost-buttons";
import { FlexboxContainers, safeAlignment, safeDirection } from "./flexbox-containers";
import { FloatingActionButtons } from "./floating-action-buttons";
import { HamburgerMenus } from "./hamburger-menus";
import { HeroBanners } from "./hero-banners";

// Batch E of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("Fieldsets depends on its input", () => {
  it("disables every field inside it when disabled", () => {
    const { container } = render(
      <Fieldsets legend="Billing" disabled>
        <input aria-label="Card number" />
      </Fieldsets>,
    );
    expect(container.querySelector("fieldset")?.disabled).toBe(true);
    expect(
      (screen.getByLabelText("Card number").closest("fieldset") as HTMLFieldSetElement).disabled,
    ).toBe(true);
  });

  it("uses the legend it is given", () => {
    render(<Fieldsets legend="Billing" />);
    expect(screen.getByText("Billing")).toBeTruthy();
  });
});

describe("Footnotes depends on its input", () => {
  it("numbers notes by first reference and keeps repeats", () => {
    expect(footnoteNumbers(["b", "a", "b"])).toEqual(
      new Map([
        ["b", 1],
        ["a", 2],
      ]),
    );
  });

  it("shows the note text it is given", () => {
    render(<Footnotes notes={[{ id: "n1", text: "Source: annual report" }]} />);
    expect(screen.getByText("Source: annual report")).toBeTruthy();
  });
});

describe("FinancialTickers depends on its input", () => {
  it("shows the symbols it is given", () => {
    render(
      <FinancialTickers
        items={[
          { symbol: "INIT", price: 5, previousClose: 4 },
          { symbol: "OTHER", price: 1, previousClose: 2 },
        ]}
      />,
    );
    expect(screen.getByText(/INIT/)).toBeTruthy();
    expect(screen.getByText(/OTHER/)).toBeTruthy();
  });
});

describe("GhostButtons depends on its input", () => {
  it("uses the label it is given and reports presses", () => {
    const onClick = vi.fn();
    render(<GhostButtons label="Back" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("cannot be pressed when disabled", () => {
    const onClick = vi.fn();
    render(<GhostButtons label="Back" disabled onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("FlexboxContainers depends on its input", () => {
  it("accepts only the listed direction and alignment", () => {
    expect(safeDirection("column")).toBe("column");
    expect(safeDirection("sideways")).toBe("row");
    expect(safeAlignment("end")).toBe("end");
    expect(safeAlignment("middle")).toBe("start");
  });

  it("renders different output for different direction", () => {
    const a = render(<FlexboxContainers direction="row" />).container.innerHTML;
    const b = render(<FlexboxContainers direction="column" />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("FloatingActionButtons depends on its input", () => {
  it("shows the label it is given and reports presses", () => {
    const onClick = vi.fn();
    render(<FloatingActionButtons label="Compose" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: /Compose/ }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("HamburgerMenus depends on its input", () => {
  it("reveals the links it is given when opened and reports the state", () => {
    const onToggle = vi.fn();
    render(<HamburgerMenus items={["Pricing", "Docs"]} onToggle={onToggle} />);
    expect(screen.queryByText("Pricing")).toBeNull();
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("Pricing")).toBeTruthy();
    expect(onToggle).toHaveBeenCalledWith(true);
  });
});

describe("HeroBanners depends on its input", () => {
  it("shows the headline and reports the action", () => {
    const onAction = vi.fn();
    render(<HeroBanners headline="Ship faster" callToAction="Try it" onAction={onAction} />);
    expect(screen.getByRole("heading", { name: "Ship faster" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try it" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
