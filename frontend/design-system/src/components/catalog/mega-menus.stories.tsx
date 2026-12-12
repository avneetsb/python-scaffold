import type { Meta, StoryObj } from "@storybook/react";

import { MegaMenus } from "./mega-menus";

const meta = {
  title: "Catalog/Data/Mega menus",
  component: MegaMenus,
  tags: ["autodocs"],
} satisfies Meta<typeof MegaMenus>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
