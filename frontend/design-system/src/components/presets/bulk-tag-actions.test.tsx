import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BulkTagActions } from "./bulk-tag-actions";

// BulkTagActions (research fin-tradebook.md, bulk tagging): tags change only on the selected trades, the status
// counts the trades that changed, and the actions need a selection and a tag.

const tagsOf = (id: string) =>
  screen.getByText(new RegExp(`^${id} `)).closest("li")?.textContent ?? "";

describe("BulkTagActions on the selected trades (exact counts)", () => {
  it("adds a normalized tag to each selected trade and reports how many changed", () => {
    const onChange = vi.fn();
    render(<BulkTagActions onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: " Gap " } });
    fireEvent.click(screen.getByRole("button", { name: "Add tag" }));
    expect(screen.getByText('Added "gap" to 2 of 2 selected trades.')).toBeTruthy();
    expect(tagsOf("T-1001")).toBe("T-1001 ACMEbreakout, gap");
    expect(tagsOf("T-1002")).toBe("T-1002 BETAnews, gap");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("adding a tag every selected trade already has changes nothing", () => {
    render(<BulkTagActions />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "gap" } });
    fireEvent.click(screen.getByRole("button", { name: "Add tag" }));
    fireEvent.click(screen.getByRole("button", { name: "Add tag" }));
    expect(screen.getByText("No selected trade changed.")).toBeTruthy();
  });

  it("removes a tag only where it is held, and the other trades keep theirs", () => {
    render(<BulkTagActions />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "breakout" } });
    fireEvent.click(screen.getByRole("button", { name: "Remove tag" }));
    expect(screen.getByText('Removed "breakout" from 1 of 2 selected trades.')).toBeTruthy();
    expect(tagsOf("T-1001")).toBe("T-1001 ACMENo tags");
    expect(tagsOf("T-1002")).toBe("T-1002 BETAnews");
  });

  it("only the ids in selectedIds change and are listed", () => {
    render(<BulkTagActions selectedIds={["T-1002"]} />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "gap" } });
    fireEvent.click(screen.getByRole("button", { name: "Add tag" }));
    expect(screen.getByText("1 trade selected.")).toBeTruthy();
    expect(screen.getByText('Added "gap" to 1 of 1 selected trade.')).toBeTruthy();
    expect(screen.queryByText(/T-1001/)).toBeNull();
    expect(tagsOf("T-1002")).toBe("T-1002 BETAnews, gap");
  });
});

describe("BulkTagActions empty states", () => {
  it("with no selection, says so and disables both actions", () => {
    render(<BulkTagActions selectedIds={[]} />);
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "gap" } });
    expect(screen.getByText("No trades selected.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Add tag" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByRole("button", { name: "Remove tag" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("with an empty tag the actions stay disabled", () => {
    render(<BulkTagActions />);
    expect((screen.getByRole("button", { name: "Add tag" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    fireEvent.change(screen.getByLabelText("Tag"), { target: { value: "   " } });
    expect((screen.getByRole("button", { name: "Remove tag" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});

describe("BulkTagActions frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<BulkTagActions />);
    const root = container.querySelector("[data-bulk-tag-actions-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("bulk-tag-actions");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container bulk-tag-actions (min-width: 640px)",
    );
  });
});
