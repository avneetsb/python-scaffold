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
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
