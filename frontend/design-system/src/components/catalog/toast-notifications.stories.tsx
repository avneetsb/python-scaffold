import type { Meta, StoryObj } from "@storybook/react";

import { ToastNotifications } from "../presets/toast-notifications";

const meta = {
  title: "Catalog/Data/Toast notifications",
  component: ToastNotifications,
  tags: ["autodocs"],
} satisfies Meta<typeof ToastNotifications>;

export default meta;

type Story = StoryObj<typeof meta>;

const MESSAGES = [
  { id: "saved", text: "Changes saved" },
  { id: "synced", text: "Synced with the server" },
];

export const Default: Story = {
  args: { messages: MESSAGES },
};

export const Empty: Story = {
  args: { messages: [] },
};

export const Light: Story = {
  args: { messages: MESSAGES },
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: { messages: MESSAGES },
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
