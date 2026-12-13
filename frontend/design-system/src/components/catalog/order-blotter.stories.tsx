import type { Meta, StoryObj } from "@storybook/react";

import { OrderBlotter } from "./order-blotter";

const meta = {
  title: "Catalog/Data/Order blotter",
  component: OrderBlotter,
  tags: ["autodocs"],
} satisfies Meta<typeof OrderBlotter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenOnly: Story = {
  args: { openOnly: true },
};

export const Empty: Story = {
  args: { orders: [] },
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
