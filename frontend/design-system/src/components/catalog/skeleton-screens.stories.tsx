import type { Meta, StoryObj } from "@storybook/react";

import { SkeletonScreens } from "./skeleton-screens";

const meta = {
  title: "Catalog/Data/Skeleton screens",
  component: SkeletonScreens,
  tags: ["autodocs"],
} satisfies Meta<typeof SkeletonScreens>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
