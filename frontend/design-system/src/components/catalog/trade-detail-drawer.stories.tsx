import type { Meta, StoryObj } from "@storybook/react";

import { TradeDetailDrawer } from "./trade-detail-drawer";

const meta = {
  title: "Catalog/Data/Trade detail drawer",
  component: TradeDetailDrawer,
  tags: ["autodocs"],
} satisfies Meta<typeof TradeDetailDrawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoTrade: Story = {
  args: { trade: null },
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
