import type { Meta, StoryObj } from "@storybook/react";

import { RibbonToolbars } from "./ribbon-toolbars";

const meta = {
  title: "Catalog/Components/Ribbon toolbars",
  component: RibbonToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof RibbonToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
