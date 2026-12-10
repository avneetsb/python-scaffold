import type { Meta, StoryObj } from "@storybook/react";

import { Snackbars } from "./snackbars";

const meta = {
  title: "Catalog/Components/Snackbars",
  component: Snackbars,
  tags: ["autodocs"],
} satisfies Meta<typeof Snackbars>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Disabled: Story = {
  args: { disabled: true },
};
