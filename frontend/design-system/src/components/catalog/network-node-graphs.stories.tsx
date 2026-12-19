import type { Meta, StoryObj } from "@storybook/react";

import { NetworkNodeGraphs } from "./network-node-graphs";

const meta = {
  title: "Catalog/Data/Network node graphs",
  component: NetworkNodeGraphs,
  tags: ["autodocs"],
} satisfies Meta<typeof NetworkNodeGraphs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    edges: [
      { from: "API", to: "DB" },
      { from: "API", to: "Cache" },
      { from: "Worker", to: "DB" },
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
