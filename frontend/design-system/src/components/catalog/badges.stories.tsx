import type { Meta, StoryObj } from "@storybook/react";

import { Badges } from "./badges";

const meta = {
  title: "Catalog/Components/Badges",
  component: Badges,
  tags: ["autodocs"],
} satisfies Meta<typeof Badges>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
