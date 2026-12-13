import type { Meta, StoryObj } from "@storybook/react";

import { TradeFilterBar } from "./trade-filter-bar";

const meta = {
  title: "Catalog/Data/Trade filter bar",
  component: TradeFilterBar,
  tags: ["autodocs"],
} satisfies Meta<typeof TradeFilterBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { trades: [] },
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
