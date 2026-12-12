import type { Meta, StoryObj } from "@storybook/react";

import { RangeSliders } from "./range-sliders";

const meta = {
  title: "Catalog/Data/Range sliders",
  component: RangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof RangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
