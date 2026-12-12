import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { clampPage } from "./pagination";
import { clampPercent } from "./percentage-inputs";
import { formatUsPhone } from "./phone-number-inputs";
import { passwordStrength } from "./password-fields";
import { dotLabel, NotificationDots } from "./notification-dots";
import { toggleOption } from "./multi-select-dropdowns";

// Batch I of non-chart presets (ADR-0014): each assertion depends on the supplied input.

describe("toggleOption depends on its input", () => {
  it("adds an absent option and removes a present one, keeping list order", () => {
    expect(toggleOption(["A", "B", "C"], ["C"], "A")).toEqual(["A", "C"]);
    expect(toggleOption(["A", "B", "C"], ["A", "C"], "C")).toEqual(["A"]);
  });
});

describe("NotificationDots depends on its input", () => {
  it("shows exact counts up to 99 and caps larger ones", () => {
    expect(dotLabel(7)).toBe("7");
    expect(dotLabel(99)).toBe("99");
    expect(dotLabel(150)).toBe("99+");
    expect(dotLabel(0)).toBeNull();
  });

  it("renders the count it is given", () => {
    render(<NotificationDots count={12} />);
    expect(screen.getByText("12")).toBeTruthy();
  });
});

describe("clampPage depends on its input", () => {
  it("keeps a page within the available range and rounds fractions", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(2.4, 5)).toBe(2);
  });
});

describe("clampPercent depends on its input", () => {
  it("keeps a percentage within 0 to 100", () => {
    expect(clampPercent(150)).toBe(100);
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(42)).toBe(42);
  });
});

describe("formatUsPhone depends on its input", () => {
  it("formats ten digits and changes with them", () => {
    expect(formatUsPhone("5551234567")).toBe("(555) 123-4567");
    expect(formatUsPhone("5559876543")).not.toBe(formatUsPhone("5551234567"));
  });
});

describe("passwordStrength depends on its input", () => {
  it("scores a longer, more varied password higher than a short plain one", () => {
    expect(passwordStrength("abc")).toBeLessThan(passwordStrength("Abcdef12!xyz"));
  });
});
