import type { Meta, StoryObj } from "@storybook/react";

import { LikeUpvoteCounters } from "./like-upvote-counters";

const meta = {
  title: "Catalog/Components/Like/Upvote counters",
  component: LikeUpvoteCounters,
  tags: ["autodocs"],
} satisfies Meta<typeof LikeUpvoteCounters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
