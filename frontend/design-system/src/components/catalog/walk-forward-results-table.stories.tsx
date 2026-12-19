import type { Meta, StoryObj } from "@storybook/react";

import { WalkForwardResultsTable } from "./walk-forward-results-table";

const meta = {
  title: "Catalog/Data/Walk-forward results table",
  component: WalkForwardResultsTable,
  tags: ["autodocs"],
} satisfies Meta<typeof WalkForwardResultsTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    folds: [
      {
        trainStart: "2024-01-01",
        trainEnd: "2024-06-30",
        testStart: "2024-07-01",
        testEnd: "2024-09-30",
        outOfSampleNetMinor: 12500,
      },
      {
        trainStart: "2024-04-01",
        trainEnd: "2024-09-30",
        testStart: "2024-10-01",
        testEnd: "2024-12-31",
        outOfSampleNetMinor: -8000,
      },
      {
        trainStart: "2024-07-01",
        trainEnd: "2024-12-31",
        testStart: "2025-01-01",
        testEnd: "2025-03-31",
        outOfSampleNetMinor: null,
      },
    ],
  },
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
