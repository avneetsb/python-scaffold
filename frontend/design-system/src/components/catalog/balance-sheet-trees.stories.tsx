import type { Meta, StoryObj } from "@storybook/react";

import { BalanceSheetTrees } from "./balance-sheet-trees";

const meta = {
  title: "Catalog/Data/Balance sheet trees",
  component: BalanceSheetTrees,
  tags: ["autodocs"],
} satisfies Meta<typeof BalanceSheetTrees>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { root: null },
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
