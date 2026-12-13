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
  args: { scrollTop: 0, viewport: 400, total: 500, threshold: 100, hasMore: true },
};

export const NearEnd: Story = {
  args: { scrollTop: 450, viewport: 400, total: 500, threshold: 100, hasMore: true },
};

export const Empty: Story = {
  args: { hasMore: false, total: 0 },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Failed: Story = {
  args: { error: "Could not load more items." },
};

export const Light: Story = {
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
