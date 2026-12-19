import type { Meta, StoryObj } from "@storybook/react";

import { VirtualizedTables } from "./virtualized-tables";

const meta = {
  title: "Catalog/Data/Virtualized tables",
  component: VirtualizedTables,
  tags: ["autodocs"],
} satisfies Meta<typeof VirtualizedTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { rows: 0 },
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
