import type { Meta, StoryObj } from "@storybook/react";

import { TimePickers } from "../presets/time-pickers";

const meta = {
  title: "Catalog/Data/Time pickers",
  component: TimePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof TimePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Start time" },
};

export const Afternoon: Story = {
  args: { label: "Start time", initial: "14:05" },
};

export const Light: Story = {
  args: { label: "Start time" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Start time" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
