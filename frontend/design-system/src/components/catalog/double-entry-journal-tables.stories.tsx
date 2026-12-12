import type { Meta, StoryObj } from "@storybook/react";

import { DoubleEntryJournalTables } from "./double-entry-journal-tables";

const meta = {
  title: "Catalog/Data/Double-entry journal tables",
  component: DoubleEntryJournalTables,
  tags: ["autodocs"],
} satisfies Meta<typeof DoubleEntryJournalTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
