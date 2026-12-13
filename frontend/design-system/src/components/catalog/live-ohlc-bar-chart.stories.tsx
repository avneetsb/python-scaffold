import type { Meta, StoryObj } from "@storybook/react";

import { sampleBars } from "../chart-plot";
import { LiveOHLCBarChart } from "./live-ohlc-bar-chart";

const meta = {
  title: "Catalog/Data/Live OHLC bar chart",
  component: LiveOHLCBarChart,
  tags: ["autodocs"],
} satisfies Meta<typeof LiveOHLCBarChart>;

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
