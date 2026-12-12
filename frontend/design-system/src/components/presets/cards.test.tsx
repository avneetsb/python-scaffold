import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Cards } from "./cards";

describe("Cards (research cards.md)", () => {
  it("is a labelled article whose heading names it and whose body is the content given", () => {
    render(<Cards title="Roadmap" body="Q3 plan" />);
    expect(screen.getByRole("article", { name: "Roadmap" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Roadmap" })).toBeTruthy();
    expect(screen.getByText("Q3 plan")).toBeTruthy();
  });

  it("shows the footer only when one is supplied", () => {
    const { container, rerender } = render(<Cards title="Plan" />);
    expect(container.querySelector("footer")).toBeNull();
    rerender(<Cards title="Plan" footer={<button type="button">Open</button>} />);
    expect(screen.getByRole("button", { name: "Open" })).toBeTruthy();
  });

  it("states an empty body in words", () => {
    render(<Cards title="Draft" body="   " />);
    expect(screen.getByText("No summary yet.")).toBeTruthy();
  });

  it("announces loading and error in place of the body", () => {
    const { rerender } = render(<Cards title="Plan" loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    expect(screen.queryByText("A short summary of the project.")).toBeNull();
    rerender(<Cards title="Plan" error="Could not load the summary." />);
    expect(screen.getByRole("alert").textContent).toBe("Could not load the summary.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Cards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container cards (min-width: 640px)");
    const root = container.querySelector("[data-cards-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
