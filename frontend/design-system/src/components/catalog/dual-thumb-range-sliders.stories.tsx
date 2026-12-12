import type { Meta, StoryObj } from "@storybook/react";

import { DualThumbRangeSliders } from "./dual-thumb-range-sliders";

const meta = {
  title: "Catalog/Data/Dual-thumb range sliders",
  component: DualThumbRangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof DualThumbRangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
