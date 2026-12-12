import type { Meta, StoryObj } from "@storybook/react";

import { SunburstCharts } from "./sunburst-charts";

const meta = {
  title: "Catalog/Data/Sunburst charts",
  component: SunburstCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof SunburstCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
