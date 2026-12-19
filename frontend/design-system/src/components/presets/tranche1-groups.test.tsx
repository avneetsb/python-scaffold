import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ButtonGroups } from "./button-groups";
import { LoadMoreButtons } from "./load-more-buttons";
import { SplitButtons } from "./split-buttons";

describe("ButtonGroups", () => {
  it("reports the index of the button used", () => {
    const onSelect = vi.fn();
    render(<ButtonGroups onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Right" }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });
});

describe("SplitButtons", () => {
  it("runs the primary action directly", () => {
    const onChoose = vi.fn();
    render(<SplitButtons onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(onChoose).toHaveBeenCalledWith("Publish");
  });

  it("opens the menu and reports a chosen option", () => {
    const onChoose = vi.fn();
    render(<SplitButtons onChoose={onChoose} />);
    fireEvent.click(screen.getByRole("button", { name: "More publish options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Schedule" }));
    expect(onChoose).toHaveBeenLastCalledWith("Schedule");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("LoadMoreButtons", () => {
  it("disables while the next page loads and re-enables after", async () => {
    let finish: () => void = () => undefined;
    const loadPage = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<LoadMoreButtons loadPage={loadPage} />);
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect((screen.getByRole("button", { name: "Loading…" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await act(async () => {
      finish();
    });
    expect((screen.getByRole("button", { name: "Load more" }) as HTMLButtonElement).disabled).toBe(
      false,
    );
    expect(loadPage).toHaveBeenCalledTimes(1);
  });

  it("disappears when there are no more pages", () => {
    const { container } = render(<LoadMoreButtons hasMore={false} />);
    expect(container.firstChild).toBeNull();
  });
});
