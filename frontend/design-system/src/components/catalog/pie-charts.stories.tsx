import type { Meta, StoryObj } from "@storybook/react";

import { PieCharts } from "./pie-charts";

const meta = {
  title: "Catalog/Data/Pie charts",
  component: PieCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof PieCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
