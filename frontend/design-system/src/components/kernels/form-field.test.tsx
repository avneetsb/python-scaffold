import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { FormField, describedByIds } from "./form-field";

describe("describedByIds", () => {
  it("lists description then error, space separated", () => {
    expect(describedByIds("d1", "e1")).toBe("d1 e1");
  });

  it("returns only the ids that exist", () => {
    expect(describedByIds("d1", undefined)).toBe("d1");
    expect(describedByIds(undefined, "e1")).toBe("e1");
    expect(describedByIds(undefined, undefined)).toBeUndefined();
  });
});

describe("FormField", () => {
  it("associates the label with the control", () => {
    render(
      <FormField label="Email">
        <input />
      </FormField>,
    );
    expect(screen.getByLabelText("Email")).toBeTruthy();
  });

  it("links the description through aria-describedby", () => {
    render(
      <FormField label="Email" description="We never share it.">
        <input />
      </FormField>,
    );
    const input = screen.getByLabelText("Email");
    const described = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(described)?.textContent).toBe("We never share it.");
  });

  it("marks the control invalid and announces the error as an alert", () => {
    render(
      <FormField label="Email" error="Enter a valid email address.">
        <input />
      </FormField>,
    );
    const input = screen.getByLabelText("Email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("Enter a valid email address.");
    const described = input.getAttribute("aria-describedby") ?? "";
    expect(described.split(" ")).toContain(screen.getByRole("alert").id);
  });

  it("leaves the control valid when there is no error", () => {
    render(
      <FormField label="Email" state="valid">
        <input />
      </FormField>,
    );
    expect(screen.getByLabelText("Email").getAttribute("aria-invalid")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
