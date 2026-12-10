import type { Meta, StoryObj } from "@storybook/react";

import { ParallelCoordinates } from "./parallel-coordinates";

const meta = {
  title: "Catalog/Components/Parallel coordinates",
  component: ParallelCoordinates,
  tags: ["autodocs"],
} satisfies Meta<typeof ParallelCoordinates>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
