import type { Meta, StoryObj } from "@storybook/react";

import { CalendarHeatmaps } from "./calendar-heatmaps";

const meta = {
  title: "Catalog/Data/Calendar heatmaps",
  component: CalendarHeatmaps,
  tags: ["autodocs"],
} satisfies Meta<typeof CalendarHeatmaps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    days: [
      { date: "2026-06-01", count: 2 },
      { date: "2026-06-02", count: 8 },
      { date: "2026-06-03", count: 0 },
    ],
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
