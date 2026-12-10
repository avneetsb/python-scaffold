import type { Meta, StoryObj } from "@storybook/react";

import { DockedToolbars } from "./docked-toolbars";

const meta = {
  title: "Catalog/Components/Docked toolbars",
  component: DockedToolbars,
  tags: ["autodocs"],
} satisfies Meta<typeof DockedToolbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
