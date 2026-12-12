import type { Meta, StoryObj } from "@storybook/react";

import { MultiLineCharts } from "./multi-line-charts";

const meta = {
  title: "Catalog/Data/Multi-line charts",
  component: MultiLineCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiLineCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
