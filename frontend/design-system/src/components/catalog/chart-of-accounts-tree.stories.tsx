import type { Meta, StoryObj } from "@storybook/react";

import { ChartOfAccountsTree } from "./chart-of-accounts-tree";

const meta = {
  title: "Catalog/Data/Chart of accounts tree",
  component: ChartOfAccountsTree,
  tags: ["autodocs"],
} satisfies Meta<typeof ChartOfAccountsTree>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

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
