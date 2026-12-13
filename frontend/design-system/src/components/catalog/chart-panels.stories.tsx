import type { Meta, StoryObj } from "@storybook/react";

import { ChartPanels } from "./chart-panels";

const meta = {
  title: "Catalog/Components/ChartPanels",
  component: ChartPanels,
  tags: ["autodocs"],
} satisfies Meta<typeof ChartPanels>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { type: "bar", data: [3, 7, 5], title: "Weekly signups" },
};

export const Area: Story = {
  args: {
    type: "area",
    data: [1, 4, 3, 6, 2],
    title: "Latency",
    description: "Request latency samples",
  },
};

export const MultiSeries: Story = {
  args: {
    type: "multiLine",
    series: [
      { name: "api", data: [1, 2, 3] },
      { name: "worker", data: [3, 2, 1] },
    ],
    title: "Throughput trends",
  },
};

export const Light: Story = {
  args: { type: "bar", data: [3, 7, 5], title: "Weekly signups" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { type: "bar", data: [3, 7, 5], title: "Weekly signups" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
