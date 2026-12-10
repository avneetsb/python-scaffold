import type { Meta, StoryObj } from "@storybook/react";

import { AvatarGroups } from "./avatar-groups";

const meta = {
  title: "Catalog/Components/Avatar groups",
  component: AvatarGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof AvatarGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
