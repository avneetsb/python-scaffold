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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
