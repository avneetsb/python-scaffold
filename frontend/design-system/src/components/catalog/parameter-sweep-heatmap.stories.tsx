import type { Meta, StoryObj } from "@storybook/react";

import { ParameterSweepHeatmap } from "./parameter-sweep-heatmap";

const meta = {
  title: "Catalog/Data/Parameter sweep heatmap",
  component: ParameterSweepHeatmap,
  tags: ["autodocs"],
} satisfies Meta<typeof ParameterSweepHeatmap>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    cells: [
      { x: 5, y: 20, netPnlMinor: 12000 },
      { x: 5, y: 30, netPnlMinor: -4000 },
      { x: 10, y: 20, netPnlMinor: 30000 },
      { x: 10, y: 30, netPnlMinor: 8000 },
      { x: 15, y: 30, netPnlMinor: -25000 },
    ],
    xParameter: "fast",
    yParameter: "slow",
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
