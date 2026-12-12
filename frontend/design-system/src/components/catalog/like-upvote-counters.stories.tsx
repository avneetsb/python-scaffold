import type { Meta, StoryObj } from "@storybook/react";

import { LikeUpvoteCounters } from "./like-upvote-counters";

const meta = {
  title: "Catalog/Data/Like/Upvote counters",
  component: LikeUpvoteCounters,
  tags: ["autodocs"],
} satisfies Meta<typeof LikeUpvoteCounters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
