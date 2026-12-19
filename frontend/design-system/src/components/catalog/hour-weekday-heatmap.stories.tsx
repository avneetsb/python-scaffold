import type { Meta, StoryObj } from "@storybook/react";

import { HourWeekdayHeatmap } from "./hour-weekday-heatmap";

const meta = {
  title: "Catalog/Data/Hour by weekday performance heatmap",
  component: HourWeekdayHeatmap,
  tags: ["autodocs"],
} satisfies Meta<typeof HourWeekdayHeatmap>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    trades: [
      { weekday: 1, hour: 9, netPnlMinor: 12000 },
      { weekday: 1, hour: 9, netPnlMinor: 8000 },
      { weekday: 1, hour: 9, netPnlMinor: 5000 },
      { weekday: 3, hour: 14, netPnlMinor: -7000 },
      { weekday: 3, hour: 14, netPnlMinor: -4000 },
      { weekday: 5, hour: 10, netPnlMinor: -15000 },
    ],
    timeZone: "America/New_York",
    currency: "USD",
  },
};

export const Empty: Story = {
  args: { trades: [] },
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
