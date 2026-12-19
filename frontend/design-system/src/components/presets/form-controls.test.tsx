import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CurrencyInputs, formatCurrency } from "./currency-inputs";
import { DualThumbRangeSliders } from "./dual-thumb-range-sliders";
import { EmailInputs } from "./email-inputs";
import { PasswordFields, passwordStrength } from "./password-fields";
import { PercentageInputs, clampPercent } from "./percentage-inputs";
import { PhoneNumberInputs, formatUsPhone } from "./phone-number-inputs";
import { RadioCards } from "./radio-cards";
import { SearchBars } from "./search-bars";
import { SingleLineTextInputs } from "./single-line-text-inputs";
import { URLInputs, isWebUrl } from "./url-inputs";

// Behaviour tests for the tranche-2 form controls. Each asserts what the control does with input,
// not only that it renders (ADR-0014).

describe("EmailInputs", () => {
  it("flags a malformed address and clears the flag for a well-formed one", () => {
    render(<EmailInputs label="Email" />);
    const field = screen.getByLabelText("Email");
    fireEvent.change(field, { target: { value: "not-an-email" } });
    expect(screen.getByRole("alert").textContent).toContain("name@example.com");
    fireEvent.change(field, { target: { value: "a@b.co" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("reports each change to onChange", () => {
    const onChange = vi.fn();
    render(<EmailInputs label="Email" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "x@y.io" } });
    expect(onChange).toHaveBeenCalledWith("x@y.io");
  });
});

describe("URLInputs", () => {
  it("accepts only absolute http or https addresses", () => {
    expect(isWebUrl("https://example.com/a")).toBe(true);
    expect(isWebUrl("ftp://example.com")).toBe(false);
    expect(isWebUrl("example.com")).toBe(false);
  });

  it("shows an alert for a non-web address", () => {
    render(<URLInputs label="Site" />);
    fireEvent.change(screen.getByLabelText("Site"), { target: { value: "ftp://x" } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});

describe("PasswordFields", () => {
  it("scores a password from its length and character classes", () => {
    expect(passwordStrength("abc")).toBe(0);
    expect(passwordStrength("Abcdefgh1")).toBe(2);
    expect(passwordStrength("Abcdefgh1!xyz")).toBe(4);
  });

  it("shows the strength label that matches the typed value", () => {
    const { container } = render(<PasswordFields label="Pass" />);
    const field = screen.getByLabelText("Pass");
    fireEvent.change(field, { target: { value: "Abcdefgh1!xyz" } });
    expect(container.querySelector("[data-strength]")?.getAttribute("data-strength")).toBe("4");
    expect(container.textContent).toContain("Strong");
  });

  it("toggles the field between masked and visible", () => {
    render(<PasswordFields label="Pass" />);
    const field = screen.getByLabelText("Pass");
    expect(field.getAttribute("type")).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(field.getAttribute("type")).toBe("text");
  });
});

describe("PhoneNumberInputs", () => {
  it("formats digits as (XXX) XXX-XXXX and keeps at most ten digits", () => {
    expect(formatUsPhone("5551234567")).toBe("(555) 123-4567");
    expect(formatUsPhone("555")).toBe("555");
    expect(formatUsPhone("5551")).toBe("(555) 1");
    expect(formatUsPhone("55512345678999")).toBe("(555) 123-4567");
  });

  it("reports digits only to onChange", () => {
    const onChange = vi.fn();
    render(<PhoneNumberInputs label="Phone" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "(555) 123-4567" } });
    expect(onChange).toHaveBeenCalledWith("5551234567");
  });
});

describe("CurrencyInputs", () => {
  it("formats an amount with two decimals and thousands separators", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
  });

  it("formats the initial value", () => {
    render(<CurrencyInputs label="Total" defaultValue={99} />);
    expect((screen.getByLabelText("Total") as HTMLInputElement).value).toBe("$99.00");
  });
});

describe("PercentageInputs", () => {
  it("clamps to the closed range 0 to 100", () => {
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(Number.NaN)).toBe(0);
    expect(clampPercent(42.5)).toBe(42.5);
  });

  it("reports the clamped value, not the raw entry", () => {
    const onChange = vi.fn();
    render(<PercentageInputs label="Discount" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Discount"), { target: { value: "250" } });
    expect(onChange).toHaveBeenCalledWith(100);
  });
});

describe("SingleLineTextInputs", () => {
  it("shows the live character count against the limit", () => {
    const { container } = render(<SingleLineTextInputs label="Name" maxLength={10} />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "abcd" } });
    expect(container.querySelector("[data-char-count]")?.textContent).toBe("4/10");
  });
});

describe("SearchBars", () => {
  it("shows a clear control only when there is a query, and clearing reports an empty query", () => {
    const onSearch = vi.fn();
    render(<SearchBars label="Search" onSearch={onSearch} />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "widgets" } });
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onSearch).toHaveBeenLastCalledWith("");
    expect((screen.getByLabelText("Search") as HTMLInputElement).value).toBe("");
  });

  it("submits the current query on submit", () => {
    const onSearch = vi.fn();
    render(<SearchBars label="Search" defaultValue="gears" onSearch={onSearch} />);
    fireEvent.submit(screen.getByRole("search"));
    expect(onSearch).toHaveBeenCalledWith("gears");
  });
});

describe("RadioCards", () => {
  it("marks the chosen card's radio as checked", () => {
    render(<RadioCards />);
    fireEvent.click(screen.getByRole("radio", { name: /Team/ }));
    expect(screen.getByRole("radio", { name: /Team/ })).toBeChecked();
  });
});

describe("DualThumbRangeSliders", () => {
  it("states the selected bounds in words", () => {
    const { container } = render(<DualThumbRangeSliders defaultValue={[10, 20]} />);
    expect(container.querySelector("[data-range-summary]")?.textContent).toBe("10 to 20");
  });
});
