import type { Meta, StoryObj } from "@storybook/react";

import { DualThumbRangeSliders } from "../presets/dual-thumb-range-sliders";

const meta = {
  title: "Catalog/Data/Dual-thumb range sliders",
  component: DualThumbRangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof DualThumbRangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Amount", defaultValue: [100, 500] },
};

export const Light: Story = {
  args: { label: "Amount", defaultValue: [100, 500] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Amount", defaultValue: [100, 500] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
