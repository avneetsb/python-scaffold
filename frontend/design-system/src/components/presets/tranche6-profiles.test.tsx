import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DefinitionLists } from "./definition-lists";
import { MetricTiles } from "./metric-tiles";
import { ProfileCards } from "./profile-cards";
import { StatBlocks, statText } from "./stat-blocks";

describe("MetricTiles", () => {
  it("shows the value with its unit and a signed change", () => {
    const { container } = render(<MetricTiles value={240} unit="orders" previous={200} />);
    expect(screen.getByText("240 orders")).toBeInTheDocument();
    expect(screen.getByText("+20%")).toBeInTheDocument();
    expect(container.querySelector("section")?.getAttribute("data-direction")).toBe("up");
  });
});

describe("ProfileCards", () => {
  it("shows initials and the role, and a mail link when an email is given", () => {
    render(<ProfileCards name="Ada Lovelace" role="Analyst" email="ada@example.com" />);
    expect(screen.getByRole("article", { name: "Ada Lovelace" }).textContent).toContain("AL");
    expect(screen.getByRole("link").getAttribute("href")).toBe("mailto:ada@example.com");
  });
});

describe("DefinitionLists", () => {
  it("shows an explicit dash for a missing definition", () => {
    render(<DefinitionLists />);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByText("The minimum number of members needed to vote.")).toBeInTheDocument();
  });
});

describe("statText", () => {
  it("rounds and appends the unit, and shows a dash for a non-finite value", () => {
    expect(statText(182.4, "ms")).toBe("182 ms");
    expect(statText(7, "")).toBe("7");
    expect(statText(Number.NaN, "ms")).toBe("—");
  });
});

describe("StatBlocks", () => {
  it("renders the figure with its unit", () => {
    render(<StatBlocks value={182.4} unit="ms" />);
    expect(screen.getByText("182 ms")).toBeInTheDocument();
  });
});
