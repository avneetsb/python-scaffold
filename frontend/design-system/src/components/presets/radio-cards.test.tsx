import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RadioCards } from "./radio-cards";

describe("RadioCards (research radio-cards.md)", () => {
  it("is a labelled radiogroup whose first card is selected by default", () => {
    render(<RadioCards label="Plan" />);
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
    expect((screen.getByRole("radio", { name: /Starter/ }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("radio", { name: /Team/ }) as HTMLInputElement).checked).toBe(false);
  });

  it("shows each card's description and reports the chosen value", () => {
    const onChange = vi.fn();
    render(<RadioCards label="Plan" onChange={onChange} />);
    expect(screen.getByText("For up to ten people.")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: /Team/ }));
    expect(onChange).toHaveBeenLastCalledWith("team");
  });

  it("says so when there are no plans", () => {
    render(<RadioCards label="Plan" options={[]} />);
    expect(screen.getByText("No plans to choose from.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RadioCards label="Plan" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container radio-card (min-width: 640px)");
    const root = container.querySelector("[data-cards-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
