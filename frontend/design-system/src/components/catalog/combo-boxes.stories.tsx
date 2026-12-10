import type { Meta, StoryObj } from "@storybook/react";

import { ComboBoxes } from "./combo-boxes";

const meta = {
  title: "Catalog/Components/Combo boxes",
  component: ComboBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof ComboBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
