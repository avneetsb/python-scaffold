import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CollapsibleNavigationRails } from "./collapsible-navigation-rails";
import { ExpandableNestedTables } from "./expandable-nested-tables";
import { FormSections } from "./form-sections";

/** State matrix: an empty section, table, or rail says so instead of rendering a blank container. */
describe("form, nested table, and rail empty states", () => {
  it("says so when a form section has no fields", () => {
    render(<FormSections title="Contact" children={undefined} />);
    expect(screen.getByText("No fields in this section.")).toBeTruthy();
  });

  it("says so when a nested table has no rows", () => {
    render(<ExpandableNestedTables rows={[]} label="Quarters" />);
    expect(screen.getByText("No rows to show.")).toBeTruthy();
  });

  it("says so when a rail has no destinations", () => {
    render(<CollapsibleNavigationRails items={[]} defaultCollapsed={false} />);
    expect(screen.getByText("No destinations.")).toBeTruthy();
  });
});
