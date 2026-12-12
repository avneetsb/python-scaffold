import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FlexboxContainers, safeAlignment, safeDirection } from "./flexbox-containers";

describe("FlexboxContainers (research flexbox-containers.md)", () => {
  it("accepts only the listed direction and alignment", () => {
    expect(safeDirection("column")).toBe("column");
    expect(safeDirection("diagonal")).toBe("row");
    expect(safeAlignment("center")).toBe("center");
    expect(safeAlignment("middle")).toBe("start");
  });

  it("names an unsupported setting and shows the safe value it fell back to", () => {
    render(<FlexboxContainers direction="diagonal" align="end" />);
    expect(screen.getByRole("status").textContent).toBe(
      "Unsupported setting; showing row and end.",
    );
    expect(
      screen.getByRole("group", { name: "Flex container" }).getAttribute("data-direction"),
    ).toBe("row");
  });

  it("lays out the children it is given in the requested direction", () => {
    render(
      <FlexboxContainers direction="column" align="center">
        <span>Left</span>
        <span>Right</span>
      </FlexboxContainers>,
    );
    const box = screen.getByRole("group", { name: "Flex container" });
    expect(box.getAttribute("data-direction")).toBe("column");
    expect(box.getAttribute("data-align")).toBe("center");
    expect(screen.queryByRole("status")).toBeNull();
    expect(box.textContent).toBe("LeftRight");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<FlexboxContainers />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container flexbox (min-width: 640px)");
    const root = container.querySelector("[data-flex-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
