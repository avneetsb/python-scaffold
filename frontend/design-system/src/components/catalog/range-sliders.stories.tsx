import type { Meta, StoryObj } from "@storybook/react";

import { RangeSliders } from "./range-sliders";

const meta = {
  title: "Catalog/Components/Range sliders",
  component: RangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof RangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
