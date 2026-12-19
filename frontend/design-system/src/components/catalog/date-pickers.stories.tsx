import type { Meta, StoryObj } from "@storybook/react";

import { DatePickers } from "../presets/date-pickers";

const meta = {
  title: "Catalog/Data/Date pickers",
  component: DatePickers,
  tags: ["autodocs"],
} satisfies Meta<typeof DatePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Start date" },
};

export const WithRange: Story = {
  args: { label: "Start date", min: "2026-01-01", max: "2026-12-31", initial: "2026-06-15" },
};

export const Light: Story = {
  args: { label: "Start date" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Start date" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
