import type { Meta, StoryObj } from "@storybook/react";

import { LineCharts } from "./line-charts";

const meta = {
  title: "Catalog/Data/Line charts",
  component: LineCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof LineCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
