import type { Meta, StoryObj } from "@storybook/react";

import { TransactionFeeds } from "./transaction-feeds";

const meta = {
  title: "Catalog/Data/Transaction feeds",
  component: TransactionFeeds,
  tags: ["autodocs"],
} satisfies Meta<typeof TransactionFeeds>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    opening: 10000,
    transactions: [
      { id: "Rent", amountCents: -2500 },
      { id: "Salary", amountCents: 4000 },
    ],
  },
};

export const Empty: Story = {
  args: { transactions: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Ledger unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
