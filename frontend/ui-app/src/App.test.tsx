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
    expect(screen.getByText("Platform status")).toBeInTheDocument();
  });

  it("renders the items page at /items", () => {
    renderAt("/items");
    expect(screen.getByRole("heading", { name: "Items" })).toBeInTheDocument();
  });

  it("renders the events page at /events", () => {
    renderAt("/events");
    expect(screen.getByText("Event ingestion")).toBeInTheDocument();
  });

  it("renders the ML page at /models", () => {
    renderAt("/models");
    expect(screen.getByText("ML playground")).toBeInTheDocument();
  });

  it("renders the nav links", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: "Items" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ML" })).toBeInTheDocument();
  });
});
