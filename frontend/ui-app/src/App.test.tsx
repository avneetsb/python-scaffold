import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import App from "./App";

function renderAt(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App shell", () => {
  // The home page renders the whole showcase synchronously; the default 5 s budget is too
  // tight on a shared CI runner.
  it("renders the home page at /", { timeout: 30_000 }, () => {
    renderAt("/");
    expect(screen.getAllByRole("heading", { name: "Platform status" }).length).toBeGreaterThan(0);
  });
});
