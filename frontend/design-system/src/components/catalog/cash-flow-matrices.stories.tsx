import type { Meta, StoryObj } from "@storybook/react";

import { CashFlowMatrices } from "./cash-flow-matrices";

const meta = {
  title: "Catalog/Data/Cash flow matrices",
  component: CashFlowMatrices,
  tags: ["autodocs"],
} satisfies Meta<typeof CashFlowMatrices>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
