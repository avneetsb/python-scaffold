import type { Meta, StoryObj } from "@storybook/react";

import { ConfirmationDialogs } from "./confirmation-dialogs";

const meta = {
  title: "Catalog/Data/Confirmation dialogs",
  component: ConfirmationDialogs,
  tags: ["autodocs"],
} satisfies Meta<typeof ConfirmationDialogs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { values: [4, 9, 6], labels: ["Alpha", "Beta", "Gamma"] },
};

export const Empty: Story = {};
