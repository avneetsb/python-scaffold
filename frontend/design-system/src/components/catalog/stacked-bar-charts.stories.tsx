import type { Meta, StoryObj } from "@storybook/react";

import { StackedBarCharts } from "./stacked-bar-charts";

const meta = {
  title: "Catalog/Data/Stacked bar charts",
  component: StackedBarCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof StackedBarCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
