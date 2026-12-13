import type { Meta, StoryObj } from "@storybook/react";

import { ActivityFeeds } from "./activity-feeds";

const meta = {
  title: "Catalog/Data/Activity feeds",
  component: ActivityFeeds,
  tags: ["autodocs"],
} satisfies Meta<typeof ActivityFeeds>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    items: [
      { at: 100, text: "Ada commented" },
      { at: 300, text: "Grace merged a change" },
      { at: 200, text: "Linus reviewed" },
    ],
    limit: 2,
  },
};

export const Empty: Story = {
  args: { items: [] },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Activity unavailable" },
};

export const Light: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: Default.args,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
