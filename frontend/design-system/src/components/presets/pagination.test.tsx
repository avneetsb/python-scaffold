import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Pagination, clampPage, pageWindow } from "./pagination";

describe("pageWindow (research pagination.md)", () => {
  it("shows every page when there are seven or fewer", () => {
    expect(pageWindow(2, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(1, 0)).toEqual([]);
  });

  it("windows a long range around the current page and marks skipped pages with a gap", () => {
    expect(pageWindow(10, 20)).toEqual([1, "gap", 9, 10, 11, "gap", 20]);
    expect(pageWindow(1, 20)).toEqual([1, 2, "gap", 20]);
    expect(pageWindow(20, 20)).toEqual([1, "gap", 19, 20]);
  });

  it("clamps the page to the range", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(2.6, 5)).toBe(3);
  });
});

describe("Pagination", () => {
  it("moves forward and back and disables the ends", () => {
    const onPageChange = vi.fn();
    render(<Pagination pageCount={3} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByText("2 of 3")).toBeInTheDocument();
  });

  it("jumps to a numbered page and marks it as the current page", () => {
    // The page list is hidden below the md container breakpoint (jsdom applies the base rule), so the
    // numbered pages are queried with hidden: true; they are on screen at md and wider.
    const onPageChange = vi.fn();
    render(<Pagination pageCount={4} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3", hidden: true }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(
      screen.getByRole("button", { name: "Page 3", hidden: true }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen.getByRole("button", { name: "Page 1", hidden: true }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("follows the page it is given and reports changes", () => {
    const { rerender } = render(<Pagination pageCount={5} page={2} />);
    expect(screen.getByText("2 of 5")).toBeInTheDocument();
    rerender(<Pagination pageCount={5} page={4} />);
    expect(screen.getByText("4 of 5")).toBeInTheDocument();
  });

  it("says so when there are no pages", () => {
    render(<Pagination pageCount={0} />);
    expect(screen.getByText("No pages.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
  });

  it("locks every control while loading or when disabled", () => {
    const { rerender } = render(<Pagination pageCount={3} defaultPage={2} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading page…");
    expect((screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    rerender(<Pagination pageCount={3} defaultPage={2} disabled />);
    expect(
      (screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("adapts to its container: the md rule shows the page list and the root is an inline-size container", () => {
    const { container } = render(<Pagination />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container pagination (min-width: 640px)");
    const root = container.querySelector("[data-pagination-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
