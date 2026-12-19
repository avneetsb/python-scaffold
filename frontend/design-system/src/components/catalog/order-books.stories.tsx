import type { Meta, StoryObj } from "@storybook/react";

import { OrderBooks } from "./order-books";

const meta = {
  title: "Catalog/Data/Order books",
  component: OrderBooks,
  tags: ["autodocs"],
} satisfies Meta<typeof OrderBooks>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    bids: [
      { price: 99.5, size: 4 },
      { price: 99, size: 6 },
    ],
    asks: [
      { price: 100, size: 3 },
      { price: 100.5, size: 5 },
    ],
  },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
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
