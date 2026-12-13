import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { LiveCandlestickChart } from "./live-candlestick-chart";

const meta = {
  title: "Catalog/Data/Live candlestick chart",
  component: LiveCandlestickChart,
  tags: ["autodocs"],
} satisfies Meta<typeof LiveCandlestickChart>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { bars: sampleBars(12) },
};

export const Empty: Story = {};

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
