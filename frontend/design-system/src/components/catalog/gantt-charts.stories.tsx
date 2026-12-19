import type { Meta, StoryObj } from "@storybook/react";

import { GanttCharts } from "./gantt-charts";

const meta = {
  title: "Catalog/Data/Gantt charts",
  component: GanttCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof GanttCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    tasks: [
      { label: "Design", start: 0, end: 4 },
      { label: "Build", start: 3, end: 12 },
      { label: "Test", start: 10, end: 14 },
    ],
  },
};

export const Empty: Story = {
  args: { tasks: [] },
};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Schedule unavailable" },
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
