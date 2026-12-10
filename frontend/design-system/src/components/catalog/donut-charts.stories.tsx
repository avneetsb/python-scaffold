import type { Meta, StoryObj } from "@storybook/react";

import { DonutCharts } from "./donut-charts";

const meta = {
  title: "Catalog/Data/Donut charts",
  component: DonutCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof DonutCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
