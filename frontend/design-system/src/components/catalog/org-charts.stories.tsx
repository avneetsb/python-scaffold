import type { Meta, StoryObj } from "@storybook/react";

import { OrgCharts } from "./org-charts";

const meta = {
  title: "Catalog/Data/Org charts",
  component: OrgCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof OrgCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
