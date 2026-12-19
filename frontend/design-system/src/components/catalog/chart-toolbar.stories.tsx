import type { Meta, StoryObj } from "@storybook/react";

import { ChartToolbar } from "./chart-toolbar";

const meta = {
  title: "Catalog/Data/Chart toolbar (timeframes, chart type)",
  component: ChartToolbar,
  tags: ["autodocs"],
} satisfies Meta<typeof ChartToolbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};

export const FewTimeframes: Story = {
  args: { timeframes: ["1m", "1h", "1d"] },
};

export const Empty: Story = {};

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
