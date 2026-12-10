import type { Meta, StoryObj } from "@storybook/react";

import { Avatars } from "./avatars";

const meta = {
  title: "Catalog/Components/Avatars",
  component: Avatars,
  tags: ["autodocs"],
} satisfies Meta<typeof Avatars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
