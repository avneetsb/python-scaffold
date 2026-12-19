import type { Meta, StoryObj } from "@storybook/react";

import { IncomeStatementTrees } from "./income-statement-trees";

const meta = {
  title: "Catalog/Data/Income statement trees",
  component: IncomeStatementTrees,
  tags: ["autodocs"],
} satisfies Meta<typeof IncomeStatementTrees>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { revenue: { name: "Revenue" }, expenses: { name: "Expenses" } },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
