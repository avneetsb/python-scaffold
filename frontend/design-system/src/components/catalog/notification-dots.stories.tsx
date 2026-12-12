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
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
