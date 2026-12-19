import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Accordions } from "./accordions";

describe("Accordions (research accordions.md)", () => {
  it("opens a section when its header is pressed and shows that panel's content", () => {
    render(<Accordions />);
    expect(screen.queryByText("Orders leave the warehouse within two days.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Shipping" }));
    expect(screen.getByText("Orders leave the warehouse within two days.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Shipping" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("closes the other section when multiple is off and keeps both open when on", () => {
    const { unmount } = render(<Accordions />);
    fireEvent.click(screen.getByRole("button", { name: "Shipping" }));
    fireEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getByRole("button", { name: "Shipping" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
    unmount();

    render(<Accordions allowMultiple />);
    fireEvent.click(screen.getByRole("button", { name: "Shipping" }));
    fireEvent.click(screen.getByRole("button", { name: "Returns" }));
    expect(screen.getByRole("button", { name: "Shipping" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Returns" }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("names each header as a button inside a heading and labels the open panel by its header", () => {
    render(<Accordions defaultOpen={["returns"]} />);
    expect(screen.getByRole("heading", { level: 3, name: "Returns" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Returns" }).textContent).toContain("thirty days");
    expect(screen.getByRole("button", { name: "Shipping" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("leaves a disabled section inert", () => {
    render(
      <Accordions items={[{ id: "a", title: "Locked", content: "hidden", disabled: true }]} />,
    );
    const header = screen.getByRole("button", { name: "Locked" }) as HTMLButtonElement;
    expect(header.disabled).toBe(true);
    fireEvent.click(header);
    expect(screen.queryByText("hidden")).toBeNull();
  });

  it("says so when there are no sections", () => {
    render(<Accordions items={[]} />);
    expect(screen.getByText("No sections to show.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("announces loading and reports an error as an alert", () => {
    const { rerender } = render(<Accordions loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading sections");
    rerender(<Accordions error="Sections unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Sections unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Accordions />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container accordions (min-width: 640px)");
    const root = container.querySelector("[data-accordions-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
