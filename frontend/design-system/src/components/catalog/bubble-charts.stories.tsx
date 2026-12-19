import type { Meta, StoryObj } from "@storybook/react";

import { BubbleCharts } from "./bubble-charts";

const meta = {
  title: "Catalog/Data/Bubble charts",
  component: BubbleCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof BubbleCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    points: [
      { label: "Alpha", x: 1, y: 2, size: 4 },
      { label: "Beta", x: 3, y: 5, size: 9 },
    ],
  },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: { ...Default.args, loading: true },
};

export const ErrorState: Story = {
  args: { ...Default.args, error: "Data unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
