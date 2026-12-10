import type { Meta, StoryObj } from "@storybook/react";

import { ContextMenus } from "./context-menus";

const meta = {
  title: "Catalog/Components/Context menus",
  component: ContextMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ContextMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
