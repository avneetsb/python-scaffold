import type { Meta, StoryObj } from "@storybook/react";

import { DateRangePickers } from "../presets/date-range-pickers";

const meta = {
  title: "Catalog/Data/Date-range pickers",
  component: DateRangePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DateRangePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Stay" },
};

export const Light: Story = {
  args: { label: "Stay" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Stay" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
