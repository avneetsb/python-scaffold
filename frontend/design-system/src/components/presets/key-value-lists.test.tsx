import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { KeyValueLists } from "./key-value-lists";

describe("KeyValueLists (research key-value-lists.md)", () => {
  it("is a labelled description list pairing each key with its value", () => {
    render(<KeyValueLists entries={[{ key: "Region", value: "EU" }]} label="Account" />);
    expect(screen.getByText("Region")).toBeTruthy();
    expect(screen.getByText("EU")).toBeTruthy();
    expect(screen.getByLabelText("Account").tagName).toBe("DL");
  });

  it("marks a missing value with an explicit dash", () => {
    render(<KeyValueLists entries={[{ key: "Renewal", value: null }]} />);
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("states that no details were recorded when the list is empty", () => {
    render(<KeyValueLists entries={[]} label="Account" />);
    expect(screen.getByText("No details recorded.")).toBeTruthy();
    expect(screen.queryByRole("definition")).toBeNull();
  });

  it("announces loading and error instead of the entries", () => {
    const { rerender } = render(<KeyValueLists loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading details…");
    rerender(<KeyValueLists error="Details unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Details unavailable.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<KeyValueLists />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container key-value (min-width: 640px)");
    const root = container.querySelector("[data-key-value-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
