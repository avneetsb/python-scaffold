import type { Meta, StoryObj } from "@storybook/react";

import { GaugeCharts } from "./gauge-charts";

const meta = {
  title: "Catalog/Data/Gauge charts",
  component: GaugeCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof GaugeCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
