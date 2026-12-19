import type { Meta, StoryObj } from "@storybook/react";

import { StackedAreaCharts } from "./stacked-area-charts";

const meta = {
  title: "Catalog/Data/Stacked area charts",
  component: StackedAreaCharts,
  tags: ["autodocs"],
} satisfies Meta<typeof StackedAreaCharts>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
    labels: ["Q1", "Q2", "Q3"],
  },
};

export const Empty: Story = {};

export const Loading: Story = {
  args: {
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
    labels: ["Q1", "Q2", "Q3"],
    loading: true,
  },
};

export const ErrorState: Story = {
  args: {
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
    labels: ["Q1", "Q2", "Q3"],
    error: "Data unavailable",
  },
};

export const Light: Story = {
  args: {
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
    labels: ["Q1", "Q2", "Q3"],
  },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: {
    series: [
      { name: "North", values: [12, 18, 9] },
      { name: "South", values: [7, 14, 16] },
    ],
    labels: ["Q1", "Q2", "Q3"],
  },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
