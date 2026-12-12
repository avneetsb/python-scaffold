import type { Meta, StoryObj } from "@storybook/react";

import { TreeGrids } from "./tree-grids";

const meta = {
  title: "Catalog/Data/Tree grids",
  component: TreeGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof TreeGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
