import type { Meta, StoryObj } from "@storybook/react";

import { FunnelCharts } from "./funnel-charts";

const meta = {
  title: "Catalog/Data/Funnel charts",
  component: FunnelCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof FunnelCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [100, 40, 10], labels: ["Visit", "Cart", "Buy"] },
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
