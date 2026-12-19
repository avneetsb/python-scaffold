import type { Meta, StoryObj } from "@storybook/react";

import { PnlHistogram } from "./pnl-histogram";

const meta = {
  title: "Catalog/Data/PnL histogram",
  component: PnlHistogram,
  tags: ["autodocs"],
} satisfies Meta<typeof PnlHistogram>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    netPnlMinor: [10000, -5000, 20000, -30000, 12000],
    bucketWidthMinor: 10000,
    currency: "USD",
  },
};

export const Empty: Story = {
  args: { netPnlMinor: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Trades unavailable" },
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
