import type { Meta, StoryObj } from "@storybook/react";

import { MasonryGrids } from "./masonry-grids";

const meta = {
  title: "Catalog/Data/Masonry grids",
  component: MasonryGrids,
  tags: ["autodocs"],
} satisfies Meta<typeof MasonryGrids>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
