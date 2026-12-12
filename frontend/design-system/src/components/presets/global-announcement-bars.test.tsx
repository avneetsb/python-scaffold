import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GlobalAnnouncementBars } from "./global-announcement-bars";

describe("GlobalAnnouncementBars (research global-announcement-bars.md)", () => {
  it("is a region named Announcement that states its message", () => {
    render(<GlobalAnnouncementBars message="Version 2 is live." />);
    const region = screen.getByRole("region", { name: "Announcement" });
    expect(region.textContent).toContain("Version 2 is live.");
  });

  it("hides when dismissed and reports it", () => {
    const onDismiss = vi.fn();
    render(<GlobalAnnouncementBars onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss announcement" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("region", { name: "Announcement" })).toBeNull();
  });

  it("renders nothing for a blank message", () => {
    const { container } = render(<GlobalAnnouncementBars message="" />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("region", { name: "Announcement" })).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<GlobalAnnouncementBars />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container announcement (min-width: 640px)");
    const root = container.querySelector("[data-announcement-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
