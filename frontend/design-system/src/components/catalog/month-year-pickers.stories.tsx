import type { Meta, StoryObj } from "@storybook/react";

import { MonthYearPickers } from "../presets/month-year-pickers";

const meta = {
  title: "Catalog/Data/Month/Year pickers",
  component: MonthYearPickers,
  tags: ["autodocs"],
} satisfies Meta<typeof MonthYearPickers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { label: "Billing month" },
};

export const WithRange: Story = {
  args: { label: "Billing month", min: "2026-01", max: "2026-12" },
};

export const Light: Story = {
  args: { label: "Billing month" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { label: "Billing month" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
