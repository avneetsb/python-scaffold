import type { Meta, StoryObj } from "@storybook/react";

import { ActionMenus } from "./action-menus";

const meta = {
  title: "Catalog/Components/Action menus (kebab/meatball)",
  component: ActionMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
