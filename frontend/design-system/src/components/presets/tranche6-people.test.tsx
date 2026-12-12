import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Avatars, initialsOf } from "./avatars";
import { AvatarGroups, visibleAvatars } from "./avatar-groups";
import { PricingCards, discountedCents } from "./pricing-cards";
import { RatingStars } from "./rating-stars";

describe("initialsOf", () => {
  it("uses the first and last initials, uppercase", () => {
    expect(initialsOf("ada lovelace")).toBe("AL");
    expect(initialsOf("Plato")).toBe("P");
    expect(initialsOf("   ")).toBe("?");
  });
});

describe("Avatars", () => {
  it("shows initials when there is no picture", () => {
    render(<Avatars name="Grace Hopper" />);
    expect(screen.getByRole("img", { name: "Grace Hopper" }).textContent).toBe("GH");
  });

  it("shows the picture when one is supplied", () => {
    render(<Avatars name="Ada" src="/a.png" />);
    expect(screen.getByRole("img").getAttribute("src")).toBe("/a.png");
  });
});

describe("visibleAvatars", () => {
  it("counts the people beyond the limit", () => {
    expect(visibleAvatars(["a", "b", "c", "d"], 2)).toEqual({ shown: ["a", "b"], hidden: 2 });
    expect(visibleAvatars(["a"], 5)).toEqual({ shown: ["a"], hidden: 0 });
  });
});

describe("AvatarGroups", () => {
  it("shows the overflow count", () => {
    render(<AvatarGroups names={["A", "B", "C", "D"]} max={2} />);
    expect(screen.getByLabelText("2 more").textContent).toBe("+2");
  });
});

describe("RatingStars", () => {
  it("reports the chosen rating", () => {
    const onChange = vi.fn();
    render(<RatingStars onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("radio")[2] as HTMLElement);
    expect(onChange).toHaveBeenCalled();
  });
});

describe("discountedCents and PricingCards", () => {
  it("applies the discount in whole cents, clamped to 0 to 100", () => {
    expect(discountedCents(4000, 10)).toBe(3600);
    expect(discountedCents(999, 50)).toBe(500);
    expect(discountedCents(4000, 150)).toBe(0);
    expect(discountedCents(4000, -5)).toBe(4000);
  });

  it("shows the struck-through price and the discounted price", () => {
    const onChoose = vi.fn();
    const { container } = render(
      <PricingCards plan="Team" priceCents={4000} discountPercent={10} onChoose={onChoose} />,
    );
    expect(container.querySelector("s")?.textContent).toBe("$40.00");
    expect(screen.getByText("$36.00 / month")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Choose Team" }));
    expect(onChoose).toHaveBeenCalledWith("Team");
  });
});
