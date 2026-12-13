import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { InlineTextLinks, linkAttributes } from "./inline-text-links";

describe("InlineTextLinks (research inline-text-links.md)", () => {
  it("opens an external link in a new tab with a safe rel, and names it as opening in a new tab", () => {
    expect(linkAttributes("https://example.com", true)).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(linkAttributes("/docs", false)).toEqual({});
    render(
      <InlineTextLinks href="https://example.com" external>
        Pricing
      </InlineTextLinks>,
    );
    const link = screen.getByRole("link", { name: "Pricing (opens in a new tab)" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("uses the href and text it is given, with no new-tab note for an internal link", () => {
    render(<InlineTextLinks href="/pricing">Pricing</InlineTextLinks>);
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link.getAttribute("href")).toBe("/pricing");
    expect(link.getAttribute("target")).toBeNull();
  });

  it("is underlined in the link colour and keeps its inline flow", () => {
    const { container } = render(<InlineTextLinks href="/docs" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("text-decoration: underline");
    const root = container.querySelector("[data-inline-link-root]") as HTMLElement;
    expect(root.style.display).toBe("inline-block");
    expect(root.style.containerType).toBe("inline-size");
  });

  it("adapts to its container: the md container rule is emitted", () => {
    const { container } = render(<InlineTextLinks href="/docs" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container inlinelink (min-width: 640px)");
  });
});
