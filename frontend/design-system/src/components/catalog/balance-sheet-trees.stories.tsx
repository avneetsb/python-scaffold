import type { Meta, StoryObj } from "@storybook/react";

import { BalanceSheetTrees } from "./balance-sheet-trees";

const meta = {
  title: "Catalog/Data/Balance sheet trees",
  component: BalanceSheetTrees,
  tags: ["autodocs"],
} satisfies Meta<typeof BalanceSheetTrees>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
