import type { Meta, StoryObj } from "@storybook/react";

import { SankeyDiagrams } from "./sankey-diagrams";

const meta = {
  title: "Catalog/Data/Sankey diagrams",
  component: SankeyDiagrams,
  tags: ["autodocs"],
} satisfies Meta<typeof SankeyDiagrams>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    flows: [
      { from: "Coal", to: "Power", value: 30 },
      { from: "Gas", to: "Power", value: 20 },
      { from: "Power", to: "Homes", value: 40 },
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
