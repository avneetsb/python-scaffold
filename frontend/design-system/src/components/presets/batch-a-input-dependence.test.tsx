import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ActionLists } from "./action-lists";
import { ActivityFeeds } from "./activity-feeds";
import { AnchorLinks } from "./anchor-links";
import { AspectRatioBoxes } from "./aspect-ratio-boxes";
import { Avatars } from "./avatars";
import { Badges } from "./badges";

// Batch A of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("ActionLists depends on its input", () => {
  it("runs an enabled action and not a disabled one", () => {
    const onRun = vi.fn();
    render(
      <ActionLists
        actions={[
          { id: "rename", label: "Rename" },
          { id: "move", label: "Move", disabled: true },
        ]}
        onRun={onRun}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Rename" }));
    expect(onRun).toHaveBeenCalledWith("rename");
    expect((screen.getByRole("button", { name: "Move" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("lists the actions it is given", () => {
    render(<ActionLists actions={[{ id: "share", label: "Share" }]} />);
    expect(screen.getByRole("button", { name: "Share" })).toBeTruthy();
  });
});

describe("ActivityFeeds depends on its input", () => {
  it("shows the newest event first and respects the limit", () => {
    render(
      <ActivityFeeds
        limit={1}
        items={[
          { at: 1, text: "older" },
          { at: 3, text: "newest" },
          { at: 2, text: "middle" },
        ]}
      />,
    );
    expect(screen.getByText("newest")).toBeTruthy();
    expect(screen.queryByText("older")).toBeNull();
  });
});

describe("AnchorLinks depends on its input", () => {
  it("marks only the active section as the current location", () => {
    const { container } = render(
      <AnchorLinks
        links={[
          { id: "overview", label: "Overview" },
          { id: "details", label: "Details" },
        ]}
        activeId="details"
      />,
    );
    const current = container.querySelectorAll('[aria-current="location"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toBe("Details");
  });
});

describe("AspectRatioBoxes depends on its input", () => {
  it("uses the ratio it is given", () => {
    const { container } = render(<AspectRatioBoxes ratioWidth={4} ratioHeight={3} />);
    expect(container.querySelector("[data-ratio]")?.getAttribute("data-ratio")).toBe("4:3");
  });

  it("falls back to square for an invalid ratio", () => {
    const { container } = render(<AspectRatioBoxes ratioWidth={0} ratioHeight={9} />);
    expect(container.querySelector("[data-ratio]")?.getAttribute("data-ratio")).toBe("1:1");
  });
});

describe("Avatars depends on its input", () => {
  it("shows the initials of the name it is given", () => {
    render(<Avatars name="Grace Brewster Hopper" />);
    expect(screen.getByText("GH")).toBeTruthy();
  });

  it("shows the picture when a source is given", () => {
    const { container } = render(<Avatars name="Ada" src="/ada.png" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/ada.png");
  });
});

describe("Badges depends on its input", () => {
  it("shows the count it is given", () => {
    render(<Badges count={7} />);
    expect(screen.getByText("7")).toBeTruthy();
  });

  it("caps large counts at 99+", () => {
    render(<Badges count={150} />);
    expect(screen.getByText("99+")).toBeTruthy();
  });

  it("draws nothing for zero", () => {
    const { container } = render(<Badges count={0} />);
    expect(container.textContent).toBe("");
  });
});
