import type { Meta, StoryObj } from "@storybook/react";

import { BubbleCharts } from "./bubble-charts";

const meta = {
  title: "Catalog/Data/Bubble charts",
  component: BubbleCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof BubbleCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    points: [
      { label: "Alpha", x: 2, y: 4, size: 12 },
      { label: "Beta", x: 5, y: 9, size: 30 },
      { label: "Gamma", x: 8, y: 3, size: 18 },
    ],
  },
};

export const Empty: Story = {};
