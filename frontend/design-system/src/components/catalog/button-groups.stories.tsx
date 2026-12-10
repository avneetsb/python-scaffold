import type { Meta, StoryObj } from "@storybook/react";

import { ButtonGroups } from "./button-groups";

const meta = {
  title: "Catalog/Components/Button groups",
  component: ButtonGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof ButtonGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
