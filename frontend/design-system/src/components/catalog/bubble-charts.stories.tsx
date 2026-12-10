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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
