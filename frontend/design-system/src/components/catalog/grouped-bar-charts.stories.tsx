import type { Meta, StoryObj } from "@storybook/react";

import { GroupedBarCharts } from "./grouped-bar-charts";

const meta = {
  title: "Catalog/Data/Grouped bar charts",
  component: GroupedBarCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof GroupedBarCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
