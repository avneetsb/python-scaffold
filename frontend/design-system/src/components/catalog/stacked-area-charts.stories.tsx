import type { Meta, StoryObj } from "@storybook/react";

import { StackedAreaCharts } from "./stacked-area-charts";

const meta = {
  title: "Catalog/Data/Stacked area charts",
  component: StackedAreaCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof StackedAreaCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
