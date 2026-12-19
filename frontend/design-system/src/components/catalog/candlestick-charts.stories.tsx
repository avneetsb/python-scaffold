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
  args: {
    rows: [
      { open: 1, high: 3, low: 0, close: 2 },
      { open: 2, high: 4, low: 1, close: 3 },
    ],
    labels: ["Mon", "Tue"],
  },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
