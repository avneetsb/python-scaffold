import type { Meta, StoryObj } from "@storybook/react";

import { ReceiptViewers } from "./receipt-viewers";

const meta = {
  title: "Catalog/Data/Receipt viewers",
  component: ReceiptViewers,
  tags: ["autodocs"],
} satisfies Meta<typeof ReceiptViewers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    lines: [
      { description: "Coffee", amountCents: 450 },
      { description: "Bagel", amountCents: 325 },
      { description: "Juice", amountCents: 300 },
    ],
    currency: "USD",
  },
};

export const Empty: Story = {
  args: { lines: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Receipt unavailable" },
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
