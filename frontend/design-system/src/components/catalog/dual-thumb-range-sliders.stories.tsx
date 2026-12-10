import type { Meta, StoryObj } from "@storybook/react";

import { DualThumbRangeSliders } from "./dual-thumb-range-sliders";

const meta = {
  title: "Catalog/Components/Dual-thumb range sliders",
  component: DualThumbRangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof DualThumbRangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
