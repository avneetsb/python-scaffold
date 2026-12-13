import type { Meta, StoryObj } from "@storybook/react";

import { PriceLadder } from "./price-ladder";

const meta = {
  title: "Catalog/Data/Price ladder (DOM)",
  component: PriceLadder,
  tags: ["autodocs"],
} satisfies Meta<typeof PriceLadder>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { bids: [], asks: [] },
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
