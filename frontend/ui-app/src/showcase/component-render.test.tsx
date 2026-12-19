import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ComponentShowcase } from "./ComponentShowcase";

// Spec scenario: every exported design-system component is shown. A component whose default render
// throws shows "<name> (<state>) failed to render" from its boundary; this test names each one.
describe("component showcase renders every component", () => {
  it("renders each component in every state without a boundary failure", () => {
    const { container } = render(<ComponentShowcase />);
    const failures = Array.from(container.querySelectorAll("p"))
      .map((node) => node.textContent ?? "")
      .filter((text) => text.endsWith("failed to render"));
    expect(failures).toEqual([]);
  });
});
