import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AvatarGroups, visibleAvatars } from "./avatar-groups";

describe("AvatarGroups (research avatar-groups.md)", () => {
  it("counts the people beyond the limit instead of dropping them", () => {
    expect(visibleAvatars(["A", "B", "C", "D"], 2)).toEqual({ shown: ["A", "B"], hidden: 2 });
    expect(visibleAvatars(["a"], 5)).toEqual({ shown: ["a"], hidden: 0 });
  });

  it("shows the overflow count as +N with an accessible name", () => {
    render(<AvatarGroups names={["A", "B", "C", "D"]} max={2} />);
    expect(screen.getByRole("img", { name: "2 more" }).textContent).toBe("+2");
  });

  it("names each visible person, and the group with its label", () => {
    render(<AvatarGroups names={["Ada", "Grace"]} max={5} label="Team" />);
    expect(screen.getByRole("group", { name: "Team" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ada" }).textContent).toBe("A");
    expect(screen.getByRole("img", { name: "Grace" }).textContent).toBe("G");
    expect(screen.queryByRole("img", { name: /more/ })).toBeNull();
  });

  it("is empty with no names: no group, and the empty message", () => {
    render(<AvatarGroups names={[]} />);
    expect(screen.getByText("No people in this group.")).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<AvatarGroups names={["Ada"]} />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container avatar-groups (min-width: 640px)");
    const root = container.querySelector("[data-avatar-groups-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
