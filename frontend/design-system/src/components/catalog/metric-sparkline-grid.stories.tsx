import type { Meta, StoryObj } from "@storybook/react";

import { MetricSparklineGrid } from "./metric-sparkline-grid";

const meta = {
  title: "Catalog/Data/Metric sparkline grid",
  component: MetricSparklineGrid,
  tags: ["autodocs"],
} satisfies Meta<typeof MetricSparklineGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SinglePoint: Story = {
  args: { metrics: [{ name: "Trades", values: [4] }] },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
