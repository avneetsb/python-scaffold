import type { Meta, StoryObj } from "@storybook/react";

import { TreeGrids } from "./tree-grids";

const meta = {
  title: "Catalog/Data/Tree grids",
  component: TreeGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof TreeGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { nodes: [] },
};

export const Loading: Story = {
  args: { loading: true },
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
