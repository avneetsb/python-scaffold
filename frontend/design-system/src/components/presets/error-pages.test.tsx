import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ErrorPages } from "./error-pages";

describe("ErrorPages (research error-pages.md)", () => {
  it("is an alert named by its code and says what went wrong", () => {
    render(<ErrorPages code={404} message="Page not found." />);
    expect(screen.getByRole("alert", { name: "Error 404" })).toBeTruthy();
    expect(screen.getByText("Page not found.")).toBeTruthy();
  });

  it("shows the code and retries when asked", () => {
    const onRetry = vi.fn();
    render(<ErrorPages code={503} onRetry={onRetry} />);
    expect(screen.getByRole("alert").getAttribute("aria-label")).toBe("Error 503");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("offers no retry when none is supplied", () => {
    render(<ErrorPages />);
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("falls back to a generic sentence when the message is blank", () => {
    render(<ErrorPages message="   " />);
    expect(screen.getByText("No details were given for this error.")).toBeTruthy();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ErrorPages />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container error (min-width: 640px)");
    const root = container.querySelector("[data-error-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
