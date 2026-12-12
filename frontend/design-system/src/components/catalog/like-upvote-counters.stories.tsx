import type { Meta, StoryObj } from "@storybook/react";

import { LikeUpvoteCounters } from "../presets/like-upvote-counters";

const meta = {
  title: "Catalog/Data/Like/Upvote counters",
  component: LikeUpvoteCounters,
  tags: ["autodocs"],
} satisfies Meta<typeof LikeUpvoteCounters>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { initialCount: 12 },
};

export const Liked: Story = {
  args: { initialCount: 12, initiallyLiked: true },
};

export const Light: Story = {
  args: { initialCount: 12 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { initialCount: 12 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
