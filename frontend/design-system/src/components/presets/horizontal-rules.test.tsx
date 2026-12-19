import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HorizontalRules } from "./horizontal-rules";

// Research horizontal-rules.md: a rule is a separator; an inset rule is marked so the stylesheet can stop it short
// of the edges. A rule has no content, so its empty state is the bare separator.

describe("HorizontalRules (research horizontal-rules.md)", () => {
  it("renders a separator that carries no text", () => {
    render(<HorizontalRules />);
    const rule = screen.getByRole("separator");
    expect(rule.tagName).toBe("HR");
    expect(rule.textContent).toBe("");
  });

  it("insets the rule only when asked", () => {
    const { rerender } = render(<HorizontalRules inset />);
    expect(screen.getByRole("separator").style.marginInline).toBe("var(--ds-space-4)");
    rerender(<HorizontalRules />);
    expect(screen.getByRole("separator").style.marginInline).toBe("");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<HorizontalRules />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container horizontal-rules (min-width: 640px)");
    const root = container.querySelector("[data-horizontal-rules-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
