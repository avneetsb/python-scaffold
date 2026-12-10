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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
