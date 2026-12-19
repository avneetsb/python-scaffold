import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AuditTrailLogs } from "./audit-trail-logs";

// AuditTrailLogs (research audit-trail-logs.md): the person filter is a labelled field, typing changes the events
// shown, and the count of shown events is announced.

const events = [
  { at: 1, actor: "ada", action: "Created invoice" },
  { at: 3, actor: "grace", action: "Approved invoice" },
  { at: 2, actor: "ada", action: "Edited amount" },
];

function shownActions(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("li")).map((li) => li.textContent ?? "");
}

describe("AuditTrailLogs input dependence", () => {
  it("narrows the events to the person typed in the filter", () => {
    const { container } = render(<AuditTrailLogs events={events} />);
    expect(shownActions(container)).toHaveLength(3);
    fireEvent.change(screen.getByLabelText("Filter by person"), {
      target: { value: "grace" },
    });
    expect(shownActions(container)).toEqual(["grace: Approved invoice (t3)"]);
    expect(screen.getByRole("status").textContent).toBe("Showing 1 of 3 events.");
  });

  it("starts on the actor it is given", () => {
    render(<AuditTrailLogs actor="ada" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect((screen.getByLabelText("Filter by person") as HTMLInputElement).value).toBe("ada");
  });

  it("says so when no event matches the filter", () => {
    const { container } = render(<AuditTrailLogs events={events} />);
    fireEvent.change(screen.getByLabelText("Filter by person"), {
      target: { value: "nobody" },
    });
    expect(shownActions(container)).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe("Showing 0 of 3 events.");
  });
});

describe("AuditTrailLogs frame (research audit-trail-logs.md)", () => {
  it("names its region and labels the filter field", () => {
    render(<AuditTrailLogs label="Audit trail" />);
    expect(screen.getByRole("region", { name: "Audit trail" })).toBeTruthy();
    const input = screen.getByLabelText("Filter by person");
    expect(input.getAttribute("type")).toBe("text");
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(3);
  });

  it("disables the filter when the log is disabled", () => {
    render(<AuditTrailLogs disabled />);
    expect((screen.getByLabelText("Filter by person") as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByRole("region", { name: "Audit trail" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<AuditTrailLogs events={[]} />);
    expect(screen.getByText("No audit events recorded.")).toBeTruthy();
    expect(screen.queryByLabelText("Filter by person")).toBeNull();
    rerender(<AuditTrailLogs loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading audit trail…");
    rerender(<AuditTrailLogs error="Audit log unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Audit log unavailable");
  });

  it("is an inline-size container and emits its md container rule and a 44px field", () => {
    const { container } = render(<AuditTrailLogs />);
    const root = container.querySelector("[data-audit-trail-logs-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("audit-trail-logs");
    const css = container.querySelector("style")?.textContent ?? "";
    expect(css).toContain("@container audit-trail-logs (min-width: 640px)");
    expect(css).toContain("min-height: 44px");
  });
});
