import type { Meta, StoryObj } from "@storybook/react";

import { DialogBoxes } from "./dialog-boxes";

const meta = {
  title: "Catalog/Components/Dialog boxes",
  component: DialogBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof DialogBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
