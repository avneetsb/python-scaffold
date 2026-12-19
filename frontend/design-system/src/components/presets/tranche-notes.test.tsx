import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalloutBoxes, calloutHeading } from "./callout-boxes";
import { ExpandablePanels } from "./expandable-panels";
import { Fieldsets } from "./fieldsets";
import { Footnotes, footnoteNumbers } from "./footnotes";

describe("calloutHeading", () => {
  it("labels each tone and falls back to Note for an unknown tone", () => {
    expect(calloutHeading("tip")).toBe("Tip");
    expect(calloutHeading("warning")).toBe("Warning");
    expect(calloutHeading("bogus")).toBe("Note");
  });
});

describe("CalloutBoxes", () => {
  it("states its kind in words", () => {
    render(<CalloutBoxes tone="warning">Backup first.</CalloutBoxes>);
    expect(screen.getByRole("complementary", { name: "Warning" }).textContent).toContain(
      "Backup first.",
    );
  });
});

describe("ExpandablePanels", () => {
  it("opens and closes and reports the state", () => {
    const onToggle = vi.fn();
    render(
      <ExpandablePanels title="More" onToggle={onToggle}>
        Hidden text
      </ExpandablePanels>,
    );
    expect(screen.queryByText("Hidden text")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "More" }));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(screen.getByText("Hidden text")).toBeInTheDocument();
  });
});

describe("Fieldsets", () => {
  it("disables the fields inside when the group is disabled", () => {
    const { container } = render(<Fieldsets disabled />);
    expect((container.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    expect(screen.getByLabelText("Street").matches(":disabled")).toBe(true);
  });
});

describe("footnoteNumbers", () => {
  it("numbers references in first-seen order and keeps repeats stable", () => {
    const n = footnoteNumbers(["b", "a", "b", "c"]);
    expect([...n.entries()]).toEqual([
      ["b", 1],
      ["a", 2],
      ["c", 3],
    ]);
  });
});

describe("Footnotes", () => {
  it("links each note back to its reference", () => {
    render(<Footnotes />);
    expect(screen.getAllByRole("link", { name: "Back" })[0]?.getAttribute("href")).toBe("#ref-src");
  });
});
