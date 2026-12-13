import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { ImageSliders } from "./image-sliders";

const PICTURES = [
  { src: "/a.png", alt: "Harbour" },
  { src: "/b.png", alt: "Quarry" },
  { src: "/c.png", alt: "Summit" },
];

describe("ImageSliders (research image-sliders.md)", () => {
  it("shows the next picture and wraps back to the first", () => {
    const onIndexChange = vi.fn();
    render(<ImageSliders images={PICTURES} onIndexChange={onIndexChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByAltText("Quarry")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByAltText("Summit")).toBeTruthy();
  });

  it("reports the position as text, so it does not depend on the picture", () => {
    render(<ImageSliders images={PICTURES} defaultIndex={1} />);
    expect(screen.getByText("2 of 3")).toBeTruthy();
  });

  it("is a named region whose picture carries its own alt text", () => {
    render(<ImageSliders images={PICTURES} label="Port photos" />);
    expect(screen.getByRole("region", { name: "Port photos" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Harbour" })).toBeTruthy();
  });

  it("says so when there are no images and hides the controls", () => {
    render(<ImageSliders images={[]} />);
    expect(screen.getByText("No images to show.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("announces loading and reports an error as an alert", () => {
    const { rerender } = render(<ImageSliders loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading images");
    rerender(<ImageSliders error="Images unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Images unavailable");
  });

  it("does not change picture when disabled", () => {
    const onIndexChange = vi.fn();
    render(<ImageSliders images={PICTURES} disabled onIndexChange={onIndexChange} />);
    const next = screen.getByRole("button", { name: "Next image" }) as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    fireEvent.click(next);
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ImageSliders images={PICTURES} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container image-sliders (min-width: 640px)");
    const root = container.querySelector("[data-image-sliders-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
