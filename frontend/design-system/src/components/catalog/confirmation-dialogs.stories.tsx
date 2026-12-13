import type { Meta, StoryObj } from "@storybook/react";

import { ConfirmationDialogs } from "./confirmation-dialogs";

const meta = {
  title: "Catalog/Data/Confirmation dialogs",
  component: ConfirmationDialogs,
  tags: ["autodocs"],
} satisfies Meta<typeof ConfirmationDialogs>;

export default meta;

type Story = StoryObj<typeof meta>;

const THEME_ARGS = { question: "Delete this item?", confirmLabel: "Delete" };

export const Default: Story = {};
export const Empty: Story = {
  args: { question: "" },
};

export const Loading: Story = {
  args: { loading: true },
};

export const ErrorState: Story = {
  args: { error: "Delete failed. Try again." },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Light: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="light">
        <Story />
      </div>
    ),
  ],
};

export const Dark: Story = {
  args: THEME_ARGS,
  decorators: [
    (Story) => (
      <div data-theme="dark">
        <Story />
      </div>
    ),
  ],
};
