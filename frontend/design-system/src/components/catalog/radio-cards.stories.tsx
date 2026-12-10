import type { Meta, StoryObj } from "@storybook/react";

import { RadioCards } from "./radio-cards";

const meta = {
  title: "Catalog/Components/Radio cards",
  component: RadioCards,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
