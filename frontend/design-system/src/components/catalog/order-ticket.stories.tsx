import type { Meta, StoryObj } from "@storybook/react";

import { OrderTicket } from "./order-ticket";

const meta = {
  title: "Catalog/Data/Order ticket",
  component: OrderTicket,
  tags: ["autodocs"],
} satisfies Meta<typeof OrderTicket>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MarketClosed: Story = {
  args: { sessionOpen: false },
};

export const InvalidPrice: Story = {
  args: { defaultPrice: "100.27" },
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
