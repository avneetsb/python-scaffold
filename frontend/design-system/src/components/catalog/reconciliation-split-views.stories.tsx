import type { Meta, StoryObj } from "@storybook/react";

import { ReconciliationSplitViews } from "./reconciliation-split-views";

const meta = {
  title: "Catalog/Data/Reconciliation split-views",
  component: ReconciliationSplitViews,
  tags: ["autodocs"],
} satisfies Meta<typeof ReconciliationSplitViews>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { rows: [] },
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
