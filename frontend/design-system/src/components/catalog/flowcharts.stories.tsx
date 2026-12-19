import type { Meta, StoryObj } from "@storybook/react";

import { Flowcharts } from "./flowcharts";

const meta = {
  title: "Catalog/Data/Flowcharts",
  component: Flowcharts,
  tags: ["autodocs"],
} satisfies Meta<typeof Flowcharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    transitions: [
      { from: "Start", to: "Check" },
      { from: "Check", to: "Ship" },
      { from: "Check", to: "Fix" },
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
