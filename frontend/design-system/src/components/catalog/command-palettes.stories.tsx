import type { Meta, StoryObj } from "@storybook/react";

import { CommandPalettes } from "./command-palettes";

const meta = {
  title: "Catalog/Components/Command palettes (Ctrl+K)",
  component: CommandPalettes,
  tags: ["autodocs"],
} satisfies Meta<typeof CommandPalettes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
