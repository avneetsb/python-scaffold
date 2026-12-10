import type { Meta, StoryObj } from "@storybook/react";

import { InfiniteScrollTriggers } from "./infinite-scroll-triggers";

const meta = {
  title: "Catalog/Components/Infinite scroll triggers",
  component: InfiniteScrollTriggers,
  tags: ["autodocs"],
} satisfies Meta<typeof InfiniteScrollTriggers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
