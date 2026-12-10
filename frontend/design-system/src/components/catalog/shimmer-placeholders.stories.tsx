import type { Meta, StoryObj } from "@storybook/react";

import { ShimmerPlaceholders } from "./shimmer-placeholders";

const meta = {
  title: "Catalog/Components/Shimmer placeholders",
  component: ShimmerPlaceholders,
  tags: ["autodocs"],
} satisfies Meta<typeof ShimmerPlaceholders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
