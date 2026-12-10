import type { Meta, StoryObj } from "@storybook/react";

import { MultiSelectChips } from "./multi-select-chips";

const meta = {
  title: "Catalog/Components/Multi-select chips",
  component: MultiSelectChips,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiSelectChips>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
