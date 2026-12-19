import type { Meta, StoryObj } from "@storybook/react";

import { FeedStatusIndicator } from "./feed-status-indicator";

const meta = {
  title: "Catalog/Data/Feed status indicator",
  component: FeedStatusIndicator,
  tags: ["autodocs"],
} satisfies Meta<typeof FeedStatusIndicator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { seqs: [1, 2, 3, 4, 5] },
};

export const GapAndDuplicate: Story = {
  args: { seqs: [1, 2, 3, 5, 5, 6] },
};

export const Reconnecting: Story = {
  args: { connection: "reconnecting", seqs: [1, 2, 3], reconnectAttempt: 2 },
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
