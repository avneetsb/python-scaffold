import type { Meta, StoryObj } from "@storybook/react";

import { ShimmerPlaceholders } from "./shimmer-placeholders";

const meta = {
  title: "Catalog/Data/Shimmer placeholders",
  component: ShimmerPlaceholders,
  tags: ["autodocs"],
} satisfies Meta<typeof ShimmerPlaceholders>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
