import type { Meta, StoryObj } from "@storybook/react";

import { PositionsWithLivePL } from "./positions-with-live-p-l";

const meta = {
  title: "Catalog/Data/Positions with live P&L",
  component: PositionsWithLivePL,
  tags: ["autodocs"],
} satisfies Meta<typeof PositionsWithLivePL>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { positions: [] },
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
