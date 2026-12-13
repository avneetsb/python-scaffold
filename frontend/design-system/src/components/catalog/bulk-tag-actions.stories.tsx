import type { Meta, StoryObj } from "@storybook/react";

import { BulkTagActions } from "./bulk-tag-actions";

const meta = {
  title: "Catalog/Data/Bulk tag actions",
  component: BulkTagActions,
  tags: ["autodocs"],
} satisfies Meta<typeof BulkTagActions>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoSelection: Story = {
  args: { selectedIds: [] },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
