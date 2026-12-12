import type { Meta, StoryObj } from "@storybook/react";

import { AvatarGroups } from "./avatar-groups";

const meta = {
  title: "Catalog/Data/Avatar groups",
  component: AvatarGroups,
  tags: ["autodocs"],
} satisfies Meta<typeof AvatarGroups>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
