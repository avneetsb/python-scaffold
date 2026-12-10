import type { Meta, StoryObj } from "@storybook/react";

import { ToastNotifications } from "./toast-notifications";

const meta = {
  title: "Catalog/Components/Toast notifications",
  component: ToastNotifications,
  tags: ["autodocs"],
} satisfies Meta<typeof ToastNotifications>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
