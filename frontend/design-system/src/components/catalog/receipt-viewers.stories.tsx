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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
