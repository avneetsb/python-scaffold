import type { Meta, StoryObj } from "@storybook/react";

import { DropdownMenus } from "./dropdown-menus";

const meta = {
  title: "Catalog/Data/Dropdown menus",
  component: DropdownMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof DropdownMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
