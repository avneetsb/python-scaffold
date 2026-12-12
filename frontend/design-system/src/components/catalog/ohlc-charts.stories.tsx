import type { Meta, StoryObj } from "@storybook/react";

import { OHLCCharts } from "./ohlc-charts";

const meta = {
  title: "Catalog/Data/OHLC charts",
  component: OHLCCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof OHLCCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
