import type { Meta, StoryObj } from "@storybook/react";

import { ConfirmationDialogs } from "./confirmation-dialogs";

const meta = {
  title: "Catalog/Components/Confirmation dialogs",
  component: ConfirmationDialogs,
  tags: ["autodocs"],
} satisfies Meta<typeof ConfirmationDialogs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
