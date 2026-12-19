import type { Meta, StoryObj } from "@storybook/react";

import { AccountSummaryBar } from "./account-summary-bar";

const meta = {
  title: "Catalog/Data/Account summary bar",
  component: AccountSummaryBar,
  tags: ["autodocs"],
} satisfies Meta<typeof AccountSummaryBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Loss: Story = {
  args: { dayPnlMinor: -25000 },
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
