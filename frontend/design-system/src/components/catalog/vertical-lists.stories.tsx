import type { Meta, StoryObj } from "@storybook/react";

import { VerticalLists } from "./vertical-lists";

const meta = {
  title: "Catalog/Data/Vertical lists",
  component: VerticalLists,
  tags: ["autodocs"],
} satisfies Meta<typeof VerticalLists>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { items: ["Inbox", "Sent", "Drafts"], label: "Folders" },
};

export const Empty: Story = {
  args: { items: [], emptyText: "No folders yet" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Light: Story = {
  args: { items: ["Inbox", "Sent", "Drafts"], label: "Folders" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { items: ["Inbox", "Sent", "Drafts"], label: "Folders" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
