import type { Meta, StoryObj } from "@storybook/react";

import { ExpandableNestedTables } from "./expandable-nested-tables";

const meta = {
  title: "Catalog/Data/Expandable nested tables",
  component: ExpandableNestedTables,
  tags: ["autodocs"],
} satisfies Meta<typeof ExpandableNestedTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
