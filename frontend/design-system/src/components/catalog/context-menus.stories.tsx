import type { Meta, StoryObj } from "@storybook/react";

import { ContextMenus } from "./context-menus";

const meta = {
  title: "Catalog/Data/Context menus",
  component: ContextMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ContextMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
