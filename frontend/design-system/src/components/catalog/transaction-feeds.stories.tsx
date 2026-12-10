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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
