import type { Meta, StoryObj } from "@storybook/react";

import { RadarCharts } from "./radar-charts";

const meta = {
  title: "Catalog/Data/Radar charts",
  component: RadarCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof RadarCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
