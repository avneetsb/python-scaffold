import type { Meta, StoryObj } from "@storybook/react";

import { DatePickers } from "./date-pickers";

const meta = {
  title: "Catalog/Components/Date pickers",
  component: DatePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
