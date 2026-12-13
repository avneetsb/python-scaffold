import { FIXTURE_LINK_ACCENT } from "../../tokens/colors";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AnchorLinks, isSafeAnchorId } from "./anchor-links";

describe("AnchorLinks (research anchor-links.md)", () => {
  it("accepts only ids that are safe in a CSS id selector", () => {
    expect(isSafeAnchorId("details")).toBe(true);
    expect(isSafeAnchorId("sec-2_a")).toBe(true);
    expect(isSafeAnchorId("2fa")).toBe(false);
    expect(isSafeAnchorId("a } body { display: none")).toBe(false);
  });

  it("links each section by its id and marks the section in view", () => {
    render(<AnchorLinks activeId="details" />);
    expect(screen.getByRole("link", { name: "Overview" }).getAttribute("href")).toBe("#overview");
    expect(screen.getByRole("link", { name: "Details" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(screen.getByRole("link", { name: "Overview" }).getAttribute("aria-current")).toBeNull();
  });

  it("gives each safe section a scroll margin and leaves unsafe ids out of the style", () => {
    const { container } = render(
      <AnchorLinks
        links={[
          { id: "details", label: "Details" },
          { id: "2fa", label: "Two-factor" },
        ]}
      />,
    );
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("#details { scroll-margin-top: var(--ds-space-8); }");
    expect(style).not.toContain(FIXTURE_LINK_ACCENT);
  });

  it("says so when there are no sections", () => {
    render(<AnchorLinks links={[]} label="Page sections" />);
    expect(screen.getByText("No sections on this page.")).toBeTruthy();
  });

  it("adapts to its container: the md rule wraps the list into a row and the root is an inline-size container", () => {
    const { container } = render(<AnchorLinks />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container anchorlinks (min-width: 640px)");
    expect(style).toContain("flex-direction: row");
    const root = container.querySelector("[data-anchor-links-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
