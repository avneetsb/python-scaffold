import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProfileCards } from "./profile-cards";

describe("ProfileCards (research profile-cards.md)", () => {
  it("is an article named by the person, with the role stated in words", () => {
    render(<ProfileCards name="Ada Lovelace" role="Analyst" />);
    expect(screen.getByRole("article", { name: "Ada Lovelace" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Ada Lovelace" })).toBeTruthy();
    expect(screen.getByText("Analyst")).toBeTruthy();
  });

  it("offers a mailto link with a 44 px target only when an email is given", () => {
    const { rerender } = render(<ProfileCards email="ada@example.com" />);
    const link = screen.getByRole("link", { name: "ada@example.com" });
    expect(link.getAttribute("href")).toBe("mailto:ada@example.com");
    expect(link.style.minHeight).toBe("44px");
    rerender(<ProfileCards />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("says so when there is no name to show", () => {
    render(<ProfileCards name="   " />);
    expect(screen.getByText("No profile to show.")).toBeTruthy();
  });

  it("announces loading and error instead of the profile", () => {
    const { rerender } = render(<ProfileCards loading={true} />);
    expect(screen.getByRole("status").textContent).toBe("Loading profile…");
    rerender(<ProfileCards error="Profile unavailable." />);
    expect(screen.getByRole("alert").textContent).toBe("Profile unavailable.");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<ProfileCards />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container profile (min-width: 640px)");
    const root = container.querySelector("[data-profile-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
