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

export const Empty: Story = {};
