import type { Meta, StoryObj } from "@storybook/react";

import { DrawdownChart } from "./drawdown-chart";

const meta = {
  title: "Catalog/Data/Drawdown chart",
  component: DrawdownChart,
  tags: ["autodocs"],
} satisfies Meta<typeof DrawdownChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { netPnlMinor: [10000, -5000, 20000, -30000, 15000], currency: "USD" },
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
