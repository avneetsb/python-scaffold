import type { Meta, StoryObj } from "@storybook/react";

import { DoubleEntryJournalTables } from "./double-entry-journal-tables";

const meta = {
  title: "Catalog/Data/Double-entry journal tables",
  component: DoubleEntryJournalTables,
  tags: ["autodocs"],
} satisfies Meta<typeof DoubleEntryJournalTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { entries: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
