import type { Meta, StoryObj } from "@storybook/react";

import { MegaMenus } from "./mega-menus";

const meta = {
  title: "Catalog/Components/Mega menus",
  component: MegaMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof MegaMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
