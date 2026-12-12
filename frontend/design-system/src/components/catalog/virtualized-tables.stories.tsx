import type { Meta, StoryObj } from "@storybook/react";

import { VirtualizedTables } from "./virtualized-tables";

const meta = {
  title: "Catalog/Data/Virtualized tables",
  component: VirtualizedTables,
  tags: ["autodocs"],
} satisfies Meta<typeof VirtualizedTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
