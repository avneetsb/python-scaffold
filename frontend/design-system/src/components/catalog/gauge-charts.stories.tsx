import type { Meta, StoryObj } from "@storybook/react";

import { GaugeCharts } from "./gauge-charts";

const meta = {
  title: "Catalog/Data/Gauge charts",
  component: GaugeCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof GaugeCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [42], labels: ["Load"] },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
