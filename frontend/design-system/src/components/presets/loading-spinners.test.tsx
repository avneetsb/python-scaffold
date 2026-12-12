import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoadingSpinners } from "./loading-spinners";

describe("LoadingSpinners (research loading-spinners.md)", () => {
  it("is a busy status named by its label and shows the label as text", () => {
    render(<LoadingSpinners label="Saving" />);
    const status = screen.getByRole("status", { name: "Saving" });
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toContain("Saving");
  });

  it("renders nothing when idle", () => {
    const { container, rerender } = render(<LoadingSpinners busy={false} />);
    expect(container.firstChild).toBeNull();
    rerender(<LoadingSpinners busy label="Fetching" />);
    expect(screen.getByRole("status", { name: "Fetching" })).toBeTruthy();
    rerender(<LoadingSpinners busy={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("stops the ring under reduced motion", () => {
    const { container } = render(<LoadingSpinners />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@media (prefers-reduced-motion: reduce)");
    expect(style).toContain("animation: none");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<LoadingSpinners />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container spinner (min-width: 640px)");
    const root = container.querySelector("[data-spinner-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
