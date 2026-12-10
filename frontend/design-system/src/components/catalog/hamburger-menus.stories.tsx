import type { Meta, StoryObj } from "@storybook/react";

import { HamburgerMenus } from "./hamburger-menus";

const meta = {
  title: "Catalog/Components/Hamburger menus",
  component: HamburgerMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof HamburgerMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
