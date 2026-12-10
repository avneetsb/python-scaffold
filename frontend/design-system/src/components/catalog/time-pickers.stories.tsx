import type { Meta, StoryObj } from "@storybook/react";

import { TimePickers } from "./time-pickers";

const meta = {
  title: "Catalog/Components/Time pickers",
  component: TimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof TimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
