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
  },
};

export const Empty: Story = {};
