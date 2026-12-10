import type { Meta, StoryObj } from "@storybook/react";

import { Pills } from "./pills";

const meta = {
  title: "Catalog/Components/Pills",
  component: Pills,
  tags: ["autodocs"],
} satisfies Meta<typeof Pills>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
