import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatBlocks, statText } from "./stat-blocks";

describe("StatBlocks (research stat-blocks.md)", () => {
  it("is a region named by its label whose figure is the value with its unit", () => {
    const { rerender } = render(<StatBlocks label="Latency" value={182.4} unit="ms" />);
    expect(screen.getByRole("region", { name: "Latency" })).toBeTruthy();
    expect(screen.getByText("182 ms")).toBeTruthy();
    rerender(<StatBlocks label="Latency" value={90} unit="ms" />);
    expect(screen.getByText("90 ms")).toBeTruthy();
  });

  it("shows a dash rather than NaN for a non-finite figure", () => {
    render(<StatBlocks value={Number.NaN} unit="ms" />);
    expect(screen.getByText("—")).toBeTruthy();
    expect(screen.queryByText(/NaN/)).toBeNull();
  });

  it("states that no value is yet recorded when the figure is missing", () => {
    render(<StatBlocks value={null} />);
    expect(screen.getByText("No value yet.")).toBeTruthy();
  });

  it("announces loading and error instead of the figure", () => {
    const { rerender } = render(<StatBlocks loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    rerender(<StatBlocks error="Figure unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Figure unavailable.");
    expect(screen.queryByText("182 ms")).toBeNull();
  });

  it("rounds and appends the unit, and shows a dash for a non-finite value", () => {
    expect(statText(182.4, "ms")).toBe("182 ms");
    expect(statText(7, "")).toBe("7");
    expect(statText(Number.NaN, "ms")).toBe("—");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<StatBlocks />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container stat (min-width: 640px)");
    const root = container.querySelector("[data-stat-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
