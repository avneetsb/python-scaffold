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
  it("renders the home page at /", () => {
    renderAt("/");
    expect(screen.getAllByRole("heading", { name: "Platform status" }).length).toBeGreaterThan(0);
  });
});
