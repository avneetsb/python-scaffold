import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SkipToContentLinks } from "./skip-to-content-links";

describe("SkipToContentLinks (research skip-to-content-links.md)", () => {
  it("links to the target it is given", () => {
    render(<SkipToContentLinks targetId="content" label="Skip to content" />);
    expect(screen.getByRole("link", { name: "Skip to content" }).getAttribute("href")).toBe(
      "#content",
    );
  });

  it("moves focus to the target when activated, and makes the target focusable", () => {
    render(
      <>
        <SkipToContentLinks targetId="main-content" />
        <main id="main-content">Body</main>
      </>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Skip to main content" }));
    const target = document.getElementById("main-content");
    expect(document.activeElement).toBe(target);
    expect(target?.getAttribute("tabindex")).toBe("-1");
  });

  it("renders nothing when there is no target, since the link would go nowhere", () => {
    const { container } = render(<SkipToContentLinks targetId="" />);
    expect(container.querySelector("a")).toBeNull();
  });

  it("sizes the focused link to a 44 by 44 target and adapts at md", () => {
    const { container } = render(<SkipToContentLinks />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("min-height: 44px");
    expect(style).toContain("@container skiplink (min-width: 640px)");
    const root = container.querySelector("[data-skip-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
