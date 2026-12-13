import type { Meta, StoryObj } from "@storybook/react";

import { SegmentedControls } from "./segmented-controls";

const meta = {
  title: "Catalog/Data/Segmented controls",
  component: SegmentedControls,
  tags: ["autodocs"],
} satisfies Meta<typeof SegmentedControls>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month" },
    ],
    defaultValue: "week",
  },
};

export const Disabled: Story = {
  args: {
    options: [
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
    ],
    disabled: true,
  },
};

export const Empty: Story = {
  args: { options: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
