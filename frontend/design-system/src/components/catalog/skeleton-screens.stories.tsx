import type { Meta, StoryObj } from "@storybook/react";

import { SkeletonScreens } from "./skeleton-screens";

const meta = {
  title: "Catalog/Components/Skeleton screens",
  component: SkeletonScreens,
  tags: ["autodocs"],
} satisfies Meta<typeof SkeletonScreens>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
