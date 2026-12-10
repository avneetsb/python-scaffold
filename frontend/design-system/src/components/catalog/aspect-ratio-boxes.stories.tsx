import type { Meta, StoryObj } from "@storybook/react";

import { AspectRatioBoxes } from "./aspect-ratio-boxes";

const meta = {
  title: "Catalog/Components/Aspect ratio boxes",
  component: AspectRatioBoxes,
  tags: ["autodocs"],
} satisfies Meta<typeof AspectRatioBoxes>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
