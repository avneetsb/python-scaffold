import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HorizontalLists } from "./horizontal-lists";
import { HorizontalTabs } from "./horizontal-tabs";
import { IconButtons } from "./icon-buttons";
import { ImageGrids, gridColumns } from "./image-grids";
import { ImageSliders } from "./image-sliders";
import { InlineAlertBanners, severityRole } from "./inline-alert-banners";
import { InlineTextLinks, linkAttributes } from "./inline-text-links";
import { InteractiveCards, isActivationKey } from "./interactive-cards";

// Batch F of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("HorizontalLists depends on its input", () => {
  it("shows the items it is given", () => {
    render(<HorizontalLists items={["Alpha", "Beta"]} />);
    expect(screen.getByText("Alpha")).toBeTruthy();
    expect(screen.getByText("Beta")).toBeTruthy();
  });

  it("says so when the list is empty", () => {
    render(<HorizontalLists items={[]} emptyText="No tags yet" />);
    expect(screen.getByText("No tags yet")).toBeTruthy();
  });
});

describe("HorizontalTabs depends on its input", () => {
  it("reports the tab chosen", () => {
    const onChange = vi.fn();
    render(
      <HorizontalTabs
        tabs={[
          { id: "one", label: "One" },
          { id: "two", label: "Two" },
        ]}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(onChange).toHaveBeenCalledWith("two");
  });
});

describe("IconButtons depends on its input", () => {
  it("is named by the label it is given and reports presses", () => {
    const onClick = vi.fn();
    render(<IconButtons label="Delete item" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete item" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("ImageGrids depends on its input", () => {
  it("bounds the column count", () => {
    expect(gridColumns(9)).toBe(6);
    expect(gridColumns(0)).toBe(1);
    expect(gridColumns(Number.NaN)).toBe(3);
  });

  it("shows the pictures it is given", () => {
    render(<ImageGrids images={[{ src: "/a.png", alt: "Harbour" }]} />);
    expect(screen.getByAltText("Harbour")).toBeTruthy();
  });
});

describe("ImageSliders depends on its input", () => {
  it("renders different output for different pictures", () => {
    const a = render(<ImageSliders images={[{ src: "/a.png", alt: "A" }]} />).container.innerHTML;
    const b = render(<ImageSliders images={[{ src: "/b.png", alt: "B" }]} />).container.innerHTML;
    expect(a).not.toBe(b);
  });
});

describe("InlineAlertBanners depends on its input", () => {
  it("is assertive for danger and warning, polite otherwise", () => {
    expect(severityRole("danger")).toBe("alert");
    expect(severityRole("warning")).toBe("alert");
    expect(severityRole("info")).toBe("status");
    expect(severityRole("success")).toBe("status");
  });

  it("shows the message it is given and reports dismissal", () => {
    const onDismiss = vi.fn();
    render(<InlineAlertBanners message="Quota reached" dismissible onDismiss={onDismiss} />);
    expect(screen.getByText("Quota reached")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /dismiss|close/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("InlineTextLinks depends on its input", () => {
  it("opens an external link in a new tab with safe rel", () => {
    expect(linkAttributes("https://example.com", true)).toEqual({
      target: "_blank",
      rel: "noopener noreferrer",
    });
    expect(linkAttributes("/docs", false)).toEqual({});
  });

  it("uses the href it is given", () => {
    render(<InlineTextLinks href="/pricing">Pricing</InlineTextLinks>);
    expect(screen.getByRole("link", { name: "Pricing" }).getAttribute("href")).toBe("/pricing");
  });
});

describe("InteractiveCards depends on its input", () => {
  it("activates only on Enter or Space", () => {
    expect(isActivationKey("Enter")).toBe(true);
    expect(isActivationKey(" ")).toBe(true);
    expect(isActivationKey("a")).toBe(false);
  });

  it("reports activation on click", () => {
    const onActivate = vi.fn();
    render(<InteractiveCards title="Invoice 42" onActivate={onActivate} />);
    fireEvent.click(screen.getByText("Invoice 42"));
    expect(onActivate).toHaveBeenCalledTimes(1);
  });
});
