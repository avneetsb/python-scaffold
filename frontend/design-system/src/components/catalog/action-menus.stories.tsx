import type { Meta, StoryObj } from "@storybook/react";

import { ActionMenus } from "./action-menus";

const meta = {
  title: "Catalog/Data/Action menus (kebab/meatball)",
  component: ActionMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
