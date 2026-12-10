import type { Meta, StoryObj } from "@storybook/react";

import { ProfileCards } from "./profile-cards";

const meta = {
  title: "Catalog/Components/Profile cards",
  component: ProfileCards,
  tags: ["autodocs"],
} satisfies Meta<typeof ProfileCards>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
