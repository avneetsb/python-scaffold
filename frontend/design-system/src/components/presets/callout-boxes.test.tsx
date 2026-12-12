import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalloutBoxes, calloutHeading } from "./callout-boxes";

describe("CalloutBoxes (research callout-boxes.md)", () => {
  it("labels each tone and falls back to Note for an unknown tone", () => {
    expect(calloutHeading("tip")).toBe("Tip");
    expect(calloutHeading("warning")).toBe("Warning");
    expect(calloutHeading("bogus")).toBe("Note");
  });

  it("is a complementary landmark named by its tone and states its content", () => {
    render(<CalloutBoxes tone="warning">Backup first.</CalloutBoxes>);
    const aside = screen.getByRole("complementary", { name: "Warning" });
    expect(aside.textContent).toContain("Backup first.");
    expect(aside.getAttribute("data-tone")).toBe("warning");
  });

  it("renders nothing when it has no content", () => {
    const { container } = render(<CalloutBoxes tone="tip">{null}</CalloutBoxes>);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("complementary")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<CalloutBoxes />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container callout (min-width: 640px)");
    const root = container.querySelector("[data-callout-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
