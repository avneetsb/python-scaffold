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
  args: { heights: [120, 80, 200, 60, 150, 90], columns: 2 },
};

export const Empty: Story = {
  args: { heights: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { heights: [120, 80, 200, 60, 150, 90], columns: 2 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { heights: [120, 80, 200, 60, 150, 90], columns: 2 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
