import type { Meta, StoryObj } from "@storybook/react";

import { MonthYearPickers } from "./month-year-pickers";

const meta = {
  title: "Catalog/Components/Month/Year pickers",
  component: MonthYearPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof MonthYearPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
