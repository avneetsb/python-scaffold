import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { TableOfContents } from "./table-of-contents";

const HEADINGS = [
  { id: "intro", text: "Introduction", level: 1 },
  { id: "setup", text: "Setup", level: 2 },
];

describe("TableOfContents (research table-of-contents.md)", () => {
  it("links each heading to its section, in page order", () => {
    render(<TableOfContents headings={HEADINGS} />);
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(["#intro", "#setup"]);
    expect(links.map((link) => link.textContent)).toEqual(["Introduction", "Setup"]);
  });

  it("indents deeper headings and marks the section in view", () => {
    render(<TableOfContents headings={HEADINGS} activeId="setup" />);
    expect(screen.getByRole("link", { name: "Setup" }).getAttribute("aria-current")).toBe(
      "location",
    );
    expect(
      screen.getByRole("link", { name: "Introduction" }).getAttribute("aria-current"),
    ).toBeNull();
    expect(screen.getByRole("link", { name: "Setup" }).parentElement?.style.paddingLeft).toBe(
      "12px",
    );
  });

  it("is a labelled navigation landmark", () => {
    render(<TableOfContents headings={HEADINGS} label="Contents" />);
    expect(screen.getByRole("navigation", { name: "Contents" })).toBeTruthy();
  });

  it("says so when there are no headings, and announces loading", () => {
    const { rerender } = render(<TableOfContents headings={[]} />);
    expect(screen.getByText("No headings on this page.")).toBeTruthy();
    rerender(<TableOfContents headings={HEADINGS} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading headings…");
  });

  it("adapts to its container: the md rule adds the side rule and the root is an inline-size container", () => {
    const { container } = render(<TableOfContents headings={HEADINGS} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container toc (min-width: 640px)");
    expect(style).toContain("min-height: 44px");
    const root = container.querySelector("[data-toc-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
