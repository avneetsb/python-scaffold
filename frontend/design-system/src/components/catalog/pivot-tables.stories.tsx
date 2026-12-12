import type { Meta, StoryObj } from "@storybook/react";

import { PivotTables } from "./pivot-tables";

const meta = {
  title: "Catalog/Data/Pivot tables",
  component: PivotTables,
  tags: ["autodocs"],
} satisfies Meta<typeof PivotTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { records: [] },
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
