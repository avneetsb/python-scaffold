import type { Meta, StoryObj } from "@storybook/react";

import { ParallelCoordinates } from "./parallel-coordinates";

const meta = {
  title: "Catalog/Data/Parallel coordinates",
  component: ParallelCoordinates,
  tags: ["autodocs"],
} satisfies Meta<typeof ParallelCoordinates>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    axes: ["Speed", "Power", "Range"],
    rows: [
      { label: "Car", values: [8, 6, 4] },
      { label: "Bike", values: [3, 2, 9] },
      { label: "Train", values: [5, 9, 7] },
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
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { ...Default.args },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
