import type { Meta, StoryObj } from "@storybook/react";

import { Badges } from "./badges";

const meta = {
  title: "Catalog/Data/Badges",
  component: Badges,
  tags: ["autodocs"],
} satisfies Meta<typeof Badges>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { count: 4, label: "Unread" },
};

export const Capped: Story = {
  args: { count: 120, label: "Messages" },
};

export const Empty: Story = {
  args: { count: 0 },
};

export const Light: Story = {
  args: { count: 4, label: "Unread" },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { count: 4, label: "Unread" },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
