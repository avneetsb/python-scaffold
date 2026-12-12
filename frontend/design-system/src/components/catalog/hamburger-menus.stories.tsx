import type { Meta, StoryObj } from "@storybook/react";

import { HamburgerMenus } from "./hamburger-menus";

const meta = {
  title: "Catalog/Data/Hamburger menus",
  component: HamburgerMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof HamburgerMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
