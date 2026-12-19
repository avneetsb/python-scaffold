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
  args: { columns: 2 },
};

export const Empty: Story = {
  args: { images: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { columns: 2 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { columns: 2 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
