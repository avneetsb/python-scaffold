import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Snackbars } from "./snackbars";

describe("Snackbars (research snackbars.md)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("announces its message in a polite status region", () => {
    render(<Snackbars message="Message sent" timeoutMs={1000} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Message sent");
    expect(status.getAttribute("aria-live")).toBe("polite");
  });

  it("dismisses itself after its timeout and reports it", () => {
    const onDismiss = vi.fn();
    render(<Snackbars message="Saved" timeoutMs={1000} onDismiss={onDismiss} />);
    expect(screen.getByRole("status").textContent).toBe("Saved");
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(screen.queryByRole("status")).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows nothing when the message is empty", () => {
    const { container } = render(<Snackbars message="   " />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Snackbars message="Saved" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container snackbar (min-width: 640px)");
    const root = container.querySelector("[data-snackbar-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
