import type { Meta, StoryObj } from "@storybook/react";

import { NotificationDots } from "./notification-dots";

const meta = {
  title: "Catalog/Data/Notification dots",
  component: NotificationDots,
  tags: ["autodocs"],
} satisfies Meta<typeof NotificationDots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { count: 3 },
};

export const Capped: Story = {
  args: { count: 120 },
};

export const Empty: Story = {
  args: { count: 0 },
};

export const Light: Story = {
  args: { count: 3 },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { count: 3 },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
