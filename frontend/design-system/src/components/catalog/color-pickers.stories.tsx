import type { Meta, StoryObj } from "@storybook/react";

import { ColorPickers } from "./color-pickers";

const meta = {
  title: "Catalog/Components/Color pickers",
  component: ColorPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof ColorPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
