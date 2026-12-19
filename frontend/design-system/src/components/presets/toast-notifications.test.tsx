import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ToastNotifications } from "./toast-notifications";

describe("ToastNotifications (research toast-notifications.md)", () => {
  it("is a polite status region named Notifications that lists each message", () => {
    render(<ToastNotifications />);
    const region = screen.getByRole("status", { name: "Notifications" });
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.textContent).toContain("Changes saved");
    expect(region.textContent).toContain("Synced with the server");
  });

  it("dismisses only the chosen message and reports its id", () => {
    const onDismiss = vi.fn();
    const { container } = render(<ToastNotifications onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss Changes saved" }));
    expect(onDismiss).toHaveBeenCalledWith("saved");
    expect(container.querySelector('[data-toast="saved"]')).toBeNull();
    expect(container.querySelector('[data-toast="synced"]')).not.toBeNull();
  });

  it("renders an empty region with no toasts when none are supplied", () => {
    const { container } = render(<ToastNotifications messages={[]} />);
    expect(screen.getByRole("status", { name: "Notifications" }).getAttribute("data-empty")).toBe(
      "true",
    );
    expect(container.querySelectorAll("[data-toast]")).toHaveLength(0);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ToastNotifications />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container toast (min-width: 640px)");
    const root = container.querySelector("[data-toast-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("toast");
  });
});
