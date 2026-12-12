import type { Meta, StoryObj } from "@storybook/react";

import { IncomeStatementTrees } from "./income-statement-trees";

const meta = {
  title: "Catalog/Data/Income statement trees",
  component: IncomeStatementTrees,
  tags: ["autodocs"],
} satisfies Meta<typeof IncomeStatementTrees>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
