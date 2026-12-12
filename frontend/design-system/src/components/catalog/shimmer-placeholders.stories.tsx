import type { Meta, StoryObj } from "@storybook/react";

import { ShimmerPlaceholders } from "../presets/shimmer-placeholders";

const meta = {
  title: "Catalog/Data/Shimmer placeholders",
  component: ShimmerPlaceholders,
  tags: ["autodocs"],
} satisfies Meta<typeof ShimmerPlaceholders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Card: Story = {
  args: { blocks: 3, label: "Loading card" },
};

export const Single: Story = {
  args: { blocks: 1, label: "Loading card" },
};

export const Light: Story = {
  args: { blocks: 3, label: "Loading card" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { blocks: 3, label: "Loading card" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
