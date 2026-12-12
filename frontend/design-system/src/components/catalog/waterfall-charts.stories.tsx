import type { Meta, StoryObj } from "@storybook/react";

import { WaterfallCharts } from "./waterfall-charts";

const meta = {
  title: "Catalog/Data/Waterfall charts",
  component: WaterfallCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof WaterfallCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
