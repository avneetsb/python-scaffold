import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DefinitionLists } from "./definition-lists";

describe("DefinitionLists (research definition-lists.md)", () => {
  it("is a labelled description list whose definitions are the text given", () => {
    render(
      <DefinitionLists
        label="Glossary"
        terms={[{ term: "Quorum", definition: "Minimum voters needed to vote." }]}
      />,
    );
    expect(screen.getByLabelText("Glossary").tagName).toBe("DL");
    expect(screen.getByText("Quorum")).toBeTruthy();
    expect(screen.getByText("Minimum voters needed to vote.")).toBeTruthy();
  });

  it("marks a missing definition with a dash", () => {
    render(<DefinitionLists terms={[{ term: "Proxy", definition: null }]} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("states that no terms are defined when the list is empty", () => {
    render(<DefinitionLists terms={[]} />);
    expect(screen.getByText("No terms defined.")).toBeTruthy();
  });

  it("announces loading and error instead of the terms", () => {
    const { rerender } = render(<DefinitionLists loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading terms…");
    rerender(<DefinitionLists error="Glossary unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Glossary unavailable.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DefinitionLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container definition (min-width: 640px)");
    const root = container.querySelector("[data-definition-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
