import type { Meta, StoryObj } from "@storybook/react";

import { CommandPalettes } from "./command-palettes";

const meta = {
  title: "Catalog/Data/Command palettes (Ctrl+K)",
  component: CommandPalettes,
  tags: ["autodocs"],
} satisfies Meta<typeof CommandPalettes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
