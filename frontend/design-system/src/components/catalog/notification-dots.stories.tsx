import type { Meta, StoryObj } from "@storybook/react";

import { NotificationDots } from "./notification-dots";

const meta = {
  title: "Catalog/Components/Notification dots",
  component: NotificationDots,
  tags: ["autodocs"],
} satisfies Meta<typeof NotificationDots>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
