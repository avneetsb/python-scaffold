import type { Meta, StoryObj } from "@storybook/react";

import { Popovers } from "./popovers";

const meta = {
  title: "Catalog/Components/Popovers",
  component: Popovers,
  tags: ["autodocs"],
} satisfies Meta<typeof Popovers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
