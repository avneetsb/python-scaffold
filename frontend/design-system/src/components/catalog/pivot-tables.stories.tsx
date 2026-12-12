import type { Meta, StoryObj } from "@storybook/react";

import { PivotTables } from "./pivot-tables";

const meta = {
  title: "Catalog/Data/Pivot tables",
  component: PivotTables,
  tags: ["autodocs"],
} satisfies Meta<typeof PivotTables>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
