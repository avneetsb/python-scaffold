import type { Meta, StoryObj } from "@storybook/react";

import { SnapshotDiffTable } from "./snapshot-diff-table";

const meta = {
  title: "Catalog/Data/Snapshot diff table",
  component: SnapshotDiffTable,
  tags: ["autodocs"],
} satisfies Meta<typeof SnapshotDiffTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoChanges: Story = {
  args: {
    before: [
      { key: "Revenue", minor: 100000 },
      { key: "Cash", minor: 50000 },
    ],
    after: [
      { key: "Revenue", minor: 100000 },
      { key: "Cash", minor: 50000 },
    ],
  },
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
