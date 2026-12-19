import type { Meta, StoryObj } from "@storybook/react";

import { RangeSliders } from "../presets/range-sliders";

const meta = {
  title: "Catalog/Data/Range sliders",
  component: RangeSliders,
  tags: ["autodocs"],
} satisfies Meta<typeof RangeSliders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Price range", defaultValue: [10, 90] },
};

export const Light: Story = {
  args: { label: "Price range", defaultValue: [10, 90] },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Price range", defaultValue: [10, 90] },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
