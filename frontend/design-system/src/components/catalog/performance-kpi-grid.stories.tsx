import type { Meta, StoryObj } from "@storybook/react";

import { PerformanceKPIGrid } from "./performance-kpi-grid";

const meta = {
  title: "Catalog/Data/Performance KPI grid",
  component: PerformanceKPIGrid,
  tags: ["autodocs"],
} satisfies Meta<typeof PerformanceKPIGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { netPnlMinor: [10000, -5000, 20000, -30000], currency: "USD" },
};

export const Empty: Story = {
  args: { netPnlMinor: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Trades unavailable" },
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
