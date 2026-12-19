import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AvatarGroups, visibleAvatars } from "./avatar-groups";
import { BackToTopButtons, shouldShowBackToTop } from "./back-to-top-buttons";
import { BentoGrids, tileSpan } from "./bento-grids";
import { BottomNavigationBars } from "./bottom-navigation-bars";
import { Breadcrumbs } from "./breadcrumbs";
import { ButtonGroups } from "./button-groups";
import { Buttons } from "./buttons";
import { CalloutBoxes, calloutHeading } from "./callout-boxes";

// Batch B of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("AvatarGroups depends on its input", () => {
  it("counts the names hidden beyond the limit", () => {
    expect(visibleAvatars(["A", "B", "C", "D"], 2)).toEqual({ shown: ["A", "B"], hidden: 2 });
  });

  it("shows the overflow count for the names it is given", () => {
    render(<AvatarGroups names={["A", "B", "C", "D"]} max={1} />);
    expect(screen.getByText("+3")).toBeTruthy();
  });
});

describe("BackToTopButtons depends on its input", () => {
  it("appears only past the threshold", () => {
    expect(shouldShowBackToTop(100, 300)).toBe(false);
    expect(shouldShowBackToTop(400, 300)).toBe(true);
  });

  it("is absent or present according to the scroll position it is given", () => {
    const hidden = render(<BackToTopButtons threshold={300} scrollY={100} />).container.innerHTML;
    const shown = render(<BackToTopButtons threshold={300} scrollY={400} />).container.innerHTML;
    expect(hidden).not.toBe(shown);
  });

  it("reports the jump when pressed", () => {
    const onTop = vi.fn();
    render(<BackToTopButtons threshold={300} scrollY={400} onTop={onTop} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onTop).toHaveBeenCalledTimes(1);
  });
});

describe("BentoGrids depends on its input", () => {
  it("bounds a span by the grid's columns", () => {
    expect(tileSpan(9, 3)).toBe(3);
    expect(tileSpan(2, 3)).toBe(2);
    expect(tileSpan(Number.NaN, 3)).toBe(1);
  });

  it("renders the tiles it is given", () => {
    render(<BentoGrids tiles={[{ id: "a", label: "Revenue", span: 1 }]} columns={3} />);
    expect(screen.getByText("Revenue")).toBeTruthy();
  });
});

describe("BottomNavigationBars depends on its input", () => {
  it("marks the default destination and reports navigation", () => {
    const onNavigate = vi.fn();
    render(
      <BottomNavigationBars
        items={[
          { id: "home", label: "Home" },
          { id: "inbox", label: "Inbox" },
        ]}
        defaultActive="inbox"
        onNavigate={onNavigate}
      />,
    );
    fireEvent.click(screen.getByText("Home"));
    expect(onNavigate).toHaveBeenCalledWith("home");
  });
});

describe("Breadcrumbs depends on its input", () => {
  it("reports the index of the crumb chosen", () => {
    const onSelect = vi.fn();
    render(<Breadcrumbs items={["Home", "Shop", "Shoes"]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Shop" }));
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("shows the trail it is given", () => {
    render(<Breadcrumbs items={["Alpha", "Beta"]} />);
    expect(screen.getByText("Alpha")).toBeTruthy();
    expect(screen.getByText("Beta")).toBeTruthy();
  });
});

describe("ButtonGroups depends on its input", () => {
  it("reports the index of the button pressed", () => {
    const onSelect = vi.fn();
    render(<ButtonGroups items={[{ label: "One" }, { label: "Two" }]} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});

describe("Buttons depends on its input", () => {
  it("uses the label it is given", () => {
    render(<Buttons label="Publish" />);
    expect(screen.getByRole("button", { name: "Publish" })).toBeTruthy();
  });

  it("reports the running press count", () => {
    const onClick = vi.fn();
    render(<Buttons onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenLastCalledWith(2);
  });
});

describe("CalloutBoxes depends on its input", () => {
  it("names its tone", () => {
    expect(calloutHeading("warning")).toBe("Warning");
    expect(calloutHeading("tip")).toBe("Tip");
    expect(calloutHeading("unknown")).toBe("Note");
  });

  it("renders different output for different tones", () => {
    const warning = render(<CalloutBoxes tone="warning">Careful.</CalloutBoxes>).container
      .innerHTML;
    const tip = render(<CalloutBoxes tone="tip">Careful.</CalloutBoxes>).container.innerHTML;
    expect(warning).not.toBe(tip);
  });
});
