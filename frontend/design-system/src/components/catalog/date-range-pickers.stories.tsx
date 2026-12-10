import type { Meta, StoryObj } from "@storybook/react";

import { DateRangePickers } from "./date-range-pickers";

const meta = {
  title: "Catalog/Components/Date-range pickers",
  component: DateRangePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DateRangePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
