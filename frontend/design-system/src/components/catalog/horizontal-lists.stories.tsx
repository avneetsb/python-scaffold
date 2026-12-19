import type { Meta, StoryObj } from "@storybook/react";

import { HorizontalLists } from "./horizontal-lists";

const meta = {
  title: "Catalog/Data/Horizontal lists",
  component: HorizontalLists,
  tags: ["autodocs"],
} satisfies Meta<typeof HorizontalLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Inbox", "Sent", "Drafts", "Archive", "Trash"], label: "Shortcuts" },
};

export const Empty: Story = {
  args: { items: [], emptyText: "Nothing pinned" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { items: ["Inbox", "Sent", "Drafts", "Archive", "Trash"], label: "Shortcuts" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: ["Inbox", "Sent", "Drafts", "Archive", "Trash"], label: "Shortcuts" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
