import type { Meta, StoryObj } from "@storybook/react";

import { LedgerBalanceSummary } from "./ledger-balance-summary";

const meta = {
  title: "Catalog/Data/Ledger balance summary",
  component: LedgerBalanceSummary,
  tags: ["autodocs"],
} satisfies Meta<typeof LedgerBalanceSummary>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Off: Story = {
  args: { statementClosingMinor: 153000 },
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
