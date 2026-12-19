import type { Meta, StoryObj } from "@storybook/react";

import { DoubleEntryJournalForm } from "./double-entry-journal-form";

const meta = {
  title: "Catalog/Data/Double-entry journal form",
  component: DoubleEntryJournalForm,
  tags: ["autodocs"],
} satisfies Meta<typeof DoubleEntryJournalForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Unbalanced: Story = {
  args: {
    defaultLines: [
      { account: "Cash at bank", debit: "1250.00", credit: "" },
      { account: "Trade receivables", debit: "", credit: "1200.00" },
    ],
  },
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
