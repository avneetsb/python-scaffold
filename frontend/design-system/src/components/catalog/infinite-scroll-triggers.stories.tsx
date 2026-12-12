import type { Meta, StoryObj } from "@storybook/react";

import { InfiniteScrollTriggers } from "./infinite-scroll-triggers";

const meta = {
  title: "Catalog/Data/Infinite scroll triggers",
  component: InfiniteScrollTriggers,
  tags: ["autodocs"],
} satisfies Meta<typeof InfiniteScrollTriggers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
