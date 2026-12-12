import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RadioButtons } from "./radio-buttons";

describe("RadioButtons (research radio-buttons.md)", () => {
  it("is a labelled radio group whose first option is selected by default", () => {
    render(<RadioButtons label="Billing period" />);
    expect(screen.getByRole("radiogroup", { name: "Billing period" })).toBeTruthy();
    expect((screen.getByRole("radio", { name: "Monthly" }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByRole("radio", { name: "Annual" }) as HTMLInputElement).checked).toBe(false);
  });

  it("reports the chosen value when another option is picked", () => {
    const onChange = vi.fn();
    render(<RadioButtons label="Billing period" onChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Annual" }));
    expect(onChange).toHaveBeenLastCalledWith("annual");
    expect((screen.getByRole("radio", { name: "Annual" }) as HTMLInputElement).checked).toBe(true);
  });

  it("says so when there are no options", () => {
    render(<RadioButtons label="Billing period" options={[]} />);
    expect(screen.getByText("No options available.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<RadioButtons label="Billing period" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container radio (min-width: 640px)");
    const root = container.querySelector("[data-radio-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
