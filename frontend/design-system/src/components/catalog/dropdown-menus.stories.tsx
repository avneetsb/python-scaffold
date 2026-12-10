import type { Meta, StoryObj } from "@storybook/react";

import { DropdownMenus } from "./dropdown-menus";

const meta = {
  title: "Catalog/Components/Dropdown menus",
  component: DropdownMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof DropdownMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
