import type { Meta, StoryObj } from "@storybook/react";

import { PointInTimePicker } from "./point-in-time-picker";

const meta = {
  title: "Catalog/Data/Point-in-time as-of picker",
  component: PointInTimePicker,
  tags: ["autodocs"],
} satisfies Meta<typeof PointInTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Unrevised: Story = {
  args: { period: "2026Q1" },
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
