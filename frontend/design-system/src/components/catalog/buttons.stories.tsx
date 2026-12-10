import type { Meta, StoryObj } from "@storybook/react";

import { Buttons } from "./buttons";

const meta = {
  title: "Catalog/Components/Buttons",
  component: Buttons,
  tags: ["autodocs"],
} satisfies Meta<typeof Buttons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
