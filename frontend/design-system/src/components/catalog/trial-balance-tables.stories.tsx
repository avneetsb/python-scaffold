import type { Meta, StoryObj } from "@storybook/react";

import { TrialBalanceTables } from "./trial-balance-tables";

const meta = {
  title: "Catalog/Data/Trial balance tables",
  component: TrialBalanceTables,
  tags: ["autodocs"],
} satisfies Meta<typeof TrialBalanceTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
