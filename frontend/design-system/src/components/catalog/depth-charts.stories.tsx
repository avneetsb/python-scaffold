import type { Meta, StoryObj } from "@storybook/react";

import { DepthCharts } from "./depth-charts";

const meta = {
  title: "Catalog/Data/Depth charts",
  component: DepthCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof DepthCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
