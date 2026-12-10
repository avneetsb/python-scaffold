import type { Meta, StoryObj } from "@storybook/react";

import { KPICards } from "./kpi-cards";

const meta = {
  title: "Catalog/Data/KPI cards",
  component: KPICards,
  tags: ["autodocs"],
} satisfies Meta<typeof KPICards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
