import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badges, badgeText } from "./badges";

describe("Badges (research badges.md)", () => {
  it("shows exact counts up to 99 and caps larger ones at 99+", () => {
    expect(badgeText(7)).toBe("7");
    expect(badgeText(99)).toBe("99");
    expect(badgeText(150)).toBe("99+");
  });

  it("re-renders the count it is given", () => {
    const { rerender } = render(<Badges count={3} label="Unread" />);
    expect(screen.getByRole("img", { name: "Unread: 3" }).textContent).toBe("3");
    rerender(<Badges count={12} label="Unread" />);
    expect(screen.getByRole("img", { name: "Unread: 12" }).textContent).toBe("12");
  });

  it("has an accessible name that states the label and the capped count", () => {
    render(<Badges count={120} label="Messages" />);
    expect(screen.getByRole("img", { name: "Messages: 99+" }).textContent).toBe("99+");
  });

  it("is empty at zero: nothing is drawn and no image role is exposed", () => {
    const { container } = render(<Badges count={0} />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("keeps the count legible in dark theme: a lighter fill with dark text", () => {
    const { container } = render(<Badges count={4} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain('[data-theme="dark"] [data-badges-root] [data-count]');
    expect(style).toContain("var(--ds-color-brand-400)");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Badges count={4} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container badges (min-width: 640px)");
    const root = container.querySelector("[data-badges-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
