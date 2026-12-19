import type { Meta, StoryObj } from "@storybook/react";

import { ScatterPlots } from "./scatter-plots";

const meta = {
  title: "Catalog/Data/Scatter plots",
  component: ScatterPlots,
  tags: ["autodocs"],
} satisfies Meta<typeof ScatterPlots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    pairs: [
      { x: 1, y: 2 },
      { x: 2, y: 5 },
      { x: 3, y: 9 },
    ],
    labels: ["A", "B", "C"],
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
