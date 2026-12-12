import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Badges, badgeText } from "./badges";
import { EmptyStates } from "./empty-states";
import { ErrorPages } from "./error-pages";
import { SkeletonScreens, skeletonLines } from "./skeleton-screens";

describe("badgeText", () => {
  it("caps at 99+ and hides zero", () => {
    expect(badgeText(4)).toBe("4");
    expect(badgeText(250)).toBe("99+");
    expect(badgeText(0)).toBeNull();
  });
});

describe("Badges", () => {
  it("renders nothing for zero", () => {
    const { container } = render(<Badges count={0} />);
    expect(container.firstChild).toBeNull();
  });

  it("states its count to assistive technology", () => {
    render(<Badges count={120} label="Messages" />);
    expect(screen.getByLabelText("Messages: 99+").textContent).toBe("99+");
  });
});

describe("skeletonLines", () => {
  it("bounds the line count to 1 to 12", () => {
    expect(skeletonLines(0)).toBe(1);
    expect(skeletonLines(40)).toBe(12);
    expect(skeletonLines(3.4)).toBe(3);
  });
});

describe("SkeletonScreens", () => {
  it("renders the bounded number of placeholder lines", () => {
    const { container } = render(<SkeletonScreens lines={5} />);
    expect(container.querySelector("[data-lines]")?.getAttribute("data-lines")).toBe("5");
    expect(container.querySelectorAll(".ds-h-3")).toHaveLength(5);
  });
});

describe("EmptyStates", () => {
  it("reports when its action is chosen", () => {
    const onAction = vi.fn();
    render(<EmptyStates onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Create a project" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

describe("ErrorPages", () => {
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
});
