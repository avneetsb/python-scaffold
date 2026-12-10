import type { Meta, StoryObj } from "@storybook/react";

import { ActionSheets } from "./action-sheets";

const meta = {
  title: "Catalog/Components/Action sheets",
  component: ActionSheets,
  tags: ["autodocs"],
} satisfies Meta<typeof ActionSheets>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
