import type { Meta, StoryObj } from "@storybook/react";

import { ImageGrids } from "./image-grids";

const meta = {
  title: "Catalog/Data/Image grids",
  component: ImageGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof ImageGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
