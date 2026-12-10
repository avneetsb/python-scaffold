import type { Meta, StoryObj } from "@storybook/react";

import { NavigationDrawers } from "./navigation-drawers";

const meta = {
  title: "Catalog/Components/Navigation drawers",
  component: NavigationDrawers,
  tags: ["autodocs"],
} satisfies Meta<typeof NavigationDrawers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
