import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Avatars, initialsOf } from "./avatars";

describe("Avatars (research avatars.md)", () => {
  it("shows the initials of a name when there is no picture", () => {
    expect(initialsOf("ada lovelace")).toBe("AL");
    expect(initialsOf("Plato")).toBe("P");
    render(<Avatars name="Grace Hopper" />);
    expect(screen.getByRole("img", { name: "Grace Hopper" }).textContent).toBe("GH");
  });

  it("shows the picture with the name as its alternative text when one is supplied", () => {
    render(<Avatars name="Ada" src="/a.png" />);
    const picture = screen.getByRole("img", { name: "Ada" });
    expect(picture.tagName).toBe("IMG");
    expect(picture.getAttribute("src")).toBe("/a.png");
  });

  it("falls back to initials when the picture fails to load (error state)", () => {
    render(<Avatars name="Ada Lovelace" src="/missing.png" />);
    fireEvent.error(screen.getByRole("img", { name: "Ada Lovelace" }));
    const fallback = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(fallback.tagName).toBe("SPAN");
    expect(fallback.textContent).toBe("AL");
  });

  it("handles a blank name: a question mark and the name Unknown person", () => {
    render(<Avatars name="   " />);
    const avatar = screen.getByRole("img", { name: "Unknown person" });
    expect(avatar.textContent).toBe("?");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<Avatars name="Ada" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container avatars (min-width: 640px)");
    const root = container.querySelector("[data-avatars-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
