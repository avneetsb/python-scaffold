import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Pills } from "./pills";

describe("Pills (research pills.md)", () => {
  it("reports the full selected set after each toggle", () => {
    const onChange = vi.fn();
    render(<Pills items={["Design", "Code", "Review"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Design" }));
    fireEvent.click(screen.getByRole("button", { name: "Code" }));
    expect(onChange).toHaveBeenLastCalledWith(["Design", "Code"]);
    fireEvent.click(screen.getByRole("button", { name: "Design" }));
    expect(onChange).toHaveBeenLastCalledWith(["Code"]);
  });

  it("exposes each pill as a toggle button whose pressed state follows the selection", () => {
    render(<Pills items={["Design", "Code"]} defaultSelected={["Code"]} />);
    expect(screen.getByRole("button", { name: "Code" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "Design" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    fireEvent.click(screen.getByRole("button", { name: "Design" }));
    expect(screen.getByRole("button", { name: "Design" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("shows a check mark on a pressed pill that assistive technology does not read twice", () => {
    const { container } = render(<Pills items={["Design", "Code"]} defaultSelected={["Code"]} />);
    const pressed = screen.getByRole("button", { name: "Code" });
    expect(pressed.querySelector("[aria-hidden=true]")?.textContent).toBe("✓ ");
    expect(container.querySelectorAll("[aria-hidden=true]")).toHaveLength(1);
  });

  it("names the group of pills with its label", () => {
    render(<Pills items={["Design"]} label="Skills" />);
    expect(screen.getByRole("group", { name: "Skills" })).toBeTruthy();
  });

  it("is empty when there is nothing to choose: no group, and the empty message", () => {
    render(<Pills items={[]} label="Tags" />);
    expect(screen.getByText("No tags to choose from.")).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("does not toggle when disabled", () => {
    const onChange = vi.fn();
    render(<Pills items={["Design"]} disabled onChange={onChange} />);
    const pill = screen.getByRole("button", { name: "Design" }) as HTMLButtonElement;
    expect(pill.disabled).toBe(true);
    fireEvent.click(pill);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Pills items={["Design"]} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container pills (min-width: 640px)");
    const root = container.querySelector("[data-pills-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
