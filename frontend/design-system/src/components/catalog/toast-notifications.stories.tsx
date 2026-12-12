import type { Meta, StoryObj } from "@storybook/react";

import { ToastNotifications } from "./toast-notifications";

const meta = {
  title: "Catalog/Data/Toast notifications",
  component: ToastNotifications,
  tags: ["autodocs"],
} satisfies Meta<typeof ToastNotifications>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
