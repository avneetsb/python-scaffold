import type { Meta, StoryObj } from "@storybook/react";

import { MetricTiles } from "../presets/metric-tiles";

const meta = {
  title: "Catalog/Data/Metric tiles",
  component: MetricTiles,
  tags: ["autodocs"],
} satisfies Meta<typeof MetricTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Orders", value: 240, unit: "orders", previous: 200 },
};

export const Empty: Story = {
  args: { label: "Orders", value: null },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Error: Story = {
  args: { error: "The metric is unavailable." },
};

export const Light: Story = {
  args: { label: "Orders", value: 240, unit: "orders", previous: 200 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Orders", value: 240, unit: "orders", previous: 200 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
