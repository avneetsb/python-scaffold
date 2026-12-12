import type { Meta, StoryObj } from "@storybook/react";

import { MonthYearPickers } from "./month-year-pickers";

const meta = {
  title: "Catalog/Data/Month/Year pickers",
  component: MonthYearPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof MonthYearPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
