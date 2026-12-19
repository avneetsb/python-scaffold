import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { dotLabel, NotificationDots } from "./notification-dots";

describe("NotificationDots (research notification-dots.md)", () => {
  it("shows exact counts up to 99 and caps larger ones at 99+", () => {
    expect(dotLabel(7)).toBe("7");
    expect(dotLabel(99)).toBe("99");
    expect(dotLabel(150)).toBe("99+");
  });

  it("re-renders the count it is given", () => {
    const { rerender } = render(<NotificationDots count={2} label="Inbox" />);
    expect(screen.getByRole("img", { name: "Inbox: 2" }).textContent).toBe("2");
    rerender(<NotificationDots count={40} label="Inbox" />);
    expect(screen.getByRole("img", { name: "Inbox: 40" }).textContent).toBe("40");
  });

  it("is empty at zero: nothing is drawn and no image role is exposed", () => {
    const { container } = render(<NotificationDots count={0} />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<NotificationDots count={3} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container notification-dots (min-width: 640px)");
    const root = container.querySelector("[data-notification-dots-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
