import type { Meta, StoryObj } from "@storybook/react";

import { ReconciliationSplitViews } from "./reconciliation-split-views";

const meta = {
  title: "Catalog/Data/Reconciliation split-views",
  component: ReconciliationSplitViews,
  tags: ["autodocs"],
} satisfies Meta<typeof ReconciliationSplitViews>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
