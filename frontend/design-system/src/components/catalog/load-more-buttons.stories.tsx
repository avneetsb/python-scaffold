import type { Meta, StoryObj } from "@storybook/react";

import { LoadMoreButtons } from "./load-more-buttons";

const meta = {
  title: "Catalog/Data/Load more buttons",
  component: LoadMoreButtons,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadMoreButtons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { hasMore: true, label: "Load more" },
};

export const Empty: Story = {
  args: { hasMore: false },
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
