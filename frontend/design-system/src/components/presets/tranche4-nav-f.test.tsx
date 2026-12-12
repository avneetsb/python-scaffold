import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActionSheets } from "./action-sheets";
import { BottomSheets } from "./bottom-sheets";
import { ImageSliders } from "./image-sliders";
import { StickyFooters, isFooterVisible } from "./sticky-footers";

describe("BottomSheets", () => {
  it("opens from the bottom and closes on Escape, reporting the state", () => {
    const onOpenChange = vi.fn();
    render(<BottomSheets onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Options" }));
    expect(screen.getByRole("dialog").getAttribute("data-edge")).toBe("bottom");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ActionSheets", () => {
  it("reports the chosen action and closes", () => {
    const onChoose = vi.fn();
    render(<ActionSheets onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.click(screen.getByRole("button", { name: "Email" }));
    expect(onChoose).toHaveBeenCalledWith("Email");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("reports null when cancelled", () => {
    const onChoose = vi.fn();
    render(<ActionSheets onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChoose).toHaveBeenCalledWith(null);
  });
});

describe("StickyFooters", () => {
  it("is shown only past the threshold", () => {
    expect(isFooterVisible(10, 40)).toBe(false);
    expect(isFooterVisible(90, 40)).toBe(true);
    const { container, rerender } = render(<StickyFooters scrollY={10} />);
    expect(container.querySelector("footer")).toBeNull();
    rerender(<StickyFooters scrollY={90} />);
    expect(screen.getByRole("contentinfo").textContent).toBe("Saved just now");
  });
});

describe("ImageSliders", () => {
  it("wraps between images and reports the position", () => {
    const onIndexChange = vi.fn();
    const { container } = render(<ImageSliders onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(container.querySelector("img")?.getAttribute("alt")).toBe("Second image");
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });
});
