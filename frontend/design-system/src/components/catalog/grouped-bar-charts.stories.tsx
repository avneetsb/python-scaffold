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
  args: {
    labels: ["Q1", "Q2", "Q3"],
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
  },
};

export const Empty: Story = {};
