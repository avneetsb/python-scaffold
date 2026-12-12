import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SearchBars } from "./search-bars";

describe("SearchBars (research search-bars.md)", () => {
  it("is a search landmark whose field is named by a real label", () => {
    render(<SearchBars label="Find trades" />);
    expect(screen.getByRole("search")).toBeTruthy();
    expect(screen.getByLabelText("Find trades")).toBeTruthy();
  });

  it("submits the current query on Enter", () => {
    const onSearch = vi.fn();
    render(<SearchBars label="Find" onSearch={onSearch} />);
    const field = screen.getByLabelText("Find") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "AAPL" } });
    fireEvent.submit(field.closest("form") as HTMLFormElement);
    expect(onSearch).toHaveBeenLastCalledWith("AAPL");
  });

  it("Escape empties the field and reports an empty query", () => {
    const onSearch = vi.fn();
    render(<SearchBars label="Find" defaultValue="AAPL" onSearch={onSearch} />);
    const field = screen.getByLabelText("Find") as HTMLInputElement;
    fireEvent.keyDown(field, { key: "Escape" });
    expect(field.value).toBe("");
    expect(onSearch).toHaveBeenLastCalledWith("");
  });

  it("the clear button appears only with a query and empties the field", () => {
    const onSearch = vi.fn();
    render(<SearchBars label="Find" defaultValue="MSFT" onSearch={onSearch} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect((screen.getByLabelText("Find") as HTMLInputElement).value).toBe("");
    expect(onSearch).toHaveBeenLastCalledWith("");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("adapts to its container: the md container rule is emitted and the form is an inline-size container", () => {
    const { container } = render(<SearchBars label="Find" />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container search-bar (min-width: 640px)");
    const root = container.querySelector("[data-search-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
