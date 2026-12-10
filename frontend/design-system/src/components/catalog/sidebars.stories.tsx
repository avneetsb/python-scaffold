import type { Meta, StoryObj } from "@storybook/react";

import { Sidebars } from "./sidebars";

const meta = {
  title: "Catalog/Components/Sidebars",
  component: Sidebars,
  tags: ["autodocs"],
} satisfies Meta<typeof Sidebars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
