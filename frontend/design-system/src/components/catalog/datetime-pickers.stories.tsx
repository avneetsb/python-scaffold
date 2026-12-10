import type { Meta, StoryObj } from "@storybook/react";

import { DatetimePickers } from "./datetime-pickers";

const meta = {
  title: "Catalog/Components/Datetime pickers",
  component: DatetimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatetimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
