import type { Meta, StoryObj } from "@storybook/react";

import { CandlestickCharts } from "./candlestick-charts";

const meta = {
  title: "Catalog/Data/Candlestick charts",
  component: CandlestickCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof CandlestickCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
