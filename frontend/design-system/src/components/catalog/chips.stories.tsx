import type { Meta, StoryObj } from "@storybook/react";

import { Chips } from "./chips";

const meta = {
  title: "Catalog/Components/Chips",
  component: Chips,
  tags: ["autodocs"],
} satisfies Meta<typeof Chips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
