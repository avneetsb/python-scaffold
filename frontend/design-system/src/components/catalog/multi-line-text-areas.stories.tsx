import type { Meta, StoryObj } from "@storybook/react";

import { MultiLineTextAreas } from "./multi-line-text-areas";

const meta = {
  title: "Catalog/Components/Multi-line text areas",
  component: MultiLineTextAreas,
  tags: ["autodocs"],
} satisfies Meta<typeof MultiLineTextAreas>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
