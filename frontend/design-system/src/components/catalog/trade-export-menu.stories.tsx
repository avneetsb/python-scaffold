import type { Meta, StoryObj } from "@storybook/react";

import { TradeExportMenu } from "./trade-export-menu";

const meta = {
  title: "Catalog/Data/Trade export menu",
  component: TradeExportMenu,
  tags: ["autodocs"],
} satisfies Meta<typeof TradeExportMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoTrades: Story = {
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
