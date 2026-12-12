import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CheckboxGroups } from "./checkbox-groups";

describe("CheckboxGroups (research checkbox-groups.md)", () => {
  it("groups the choices under a named label with the default selection checked", () => {
    render(<CheckboxGroups label="Notify me by" />);
    expect(screen.getByRole("group", { name: "Notify me by" })).toBeTruthy();
    expect((screen.getByRole("checkbox", { name: "Email" }) as HTMLInputElement).checked).toBe(
      true,
    );
    expect((screen.getByRole("checkbox", { name: "SMS" }) as HTMLInputElement).checked).toBe(false);
  });

  it("reports the full set of selected values on each change", () => {
    const onChange = vi.fn();
    render(<CheckboxGroups label="Notify me by" onChange={onChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "SMS" }));
    expect(onChange).toHaveBeenLastCalledWith(["email", "sms"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Email" }));
    expect(onChange).toHaveBeenLastCalledWith(["sms"]);
  });

  it("says so when there are no options", () => {
    render(<CheckboxGroups label="Notify me by" options={[]} />);
    expect(screen.getByText("No options available.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CheckboxGroups label="Notify me by" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container checkbox-group (min-width: 640px)");
    const root = container.querySelector("[data-group-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
