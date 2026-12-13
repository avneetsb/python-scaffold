import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Lightboxes } from "./lightboxes";

describe("Lightboxes (research lightboxes.md)", () => {
  it("opens, steps through images with wrapping, and closes on Escape", () => {
    const onClose = vi.fn();
    render(<Lightboxes onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    const dialog = screen.getByRole("dialog", { name: "Gallery" });
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo two");
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo one");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement?.textContent).toBe("Open gallery");
  });

  it("steps with the Previous and Next controls and reports the position", () => {
    render(<Lightboxes />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    expect(screen.getByText("1 of 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo two");
    expect(screen.getByText("2 of 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByRole("img").getAttribute("alt")).toBe("Photo one");
  });

  it("moves focus to the Close control when it opens", () => {
    render(<Lightboxes />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    expect(document.activeElement?.textContent).toBe("Close");
  });

  it("says so when there are no images", () => {
    render(<Lightboxes images={[]} />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    expect(screen.getByText("No images to show.")).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("announces loading and error instead of the image, and disables the opener", () => {
    const { rerender } = render(<Lightboxes loading />);
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    expect(screen.getByRole("status").textContent).toBe("Loading images…");
    rerender(<Lightboxes error="Images unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Images unavailable");
    rerender(<Lightboxes disabled />);
    expect(
      (screen.getByRole("button", { name: "Open gallery" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Lightboxes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container lightboxes (min-width: 640px)");
    const root = container.querySelector("[data-lightboxes-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
